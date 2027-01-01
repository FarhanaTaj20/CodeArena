
import logging
import os
import re
import shutil
import subprocess
import tempfile
import threading
import time
import uuid

from dataclasses import dataclass
from pathlib import Path

logger = logging.getLogger(__name__)

DOCKER_EXECUTABLE = "docker"

MAX_OUTPUT_BYTES = 1_000_000
MAX_SOURCE_BYTES = 1_000_000
MAX_STDIN_BYTES = 1_000_000

MAX_EXECUTION_SECONDS = 30
EXECUTION_GRACE_SECONDS = 3

BUILD_DIRECTORY = "/build"
LEGACY_EXECUTABLE_PATH = "/tmp/codearena_program"
EXECUTABLE_PATH = f"{BUILD_DIRECTORY}/codearena_program"


class SandboxError(Exception):
    pass


class SandboxUnavailableError(SandboxError):
    pass


class SandboxOutputLimitError(SandboxError):
    pass


class SandboxTimeoutError(SandboxError):
    pass


@dataclass
class SandboxResult:
    exit_code: int | None
    stdout: str
    stderr: str
    execution_time_ms: int
    timed_out: bool = False
    output_limited: bool = False
    memory_used_kb: int = 0
    memory_measured: bool = False


def _validate_image(image: str) -> str:
    if not isinstance(image, str) or not re.fullmatch(
        r"[a-zA-Z0-9][a-zA-Z0-9._/:@-]{0,254}",
        image,
    ):
        raise ValueError("Invalid runtime image")
    return image


def _validate_source(source_code: str, filename: str) -> None:
    if not isinstance(source_code, str):
        raise ValueError("Source code must be a string")

    if len(source_code.encode("utf-8")) > MAX_SOURCE_BYTES:
        raise ValueError("Source code exceeds maximum size")

    if not isinstance(filename, str) or not re.fullmatch(
        r"[a-zA-Z0-9_.-]{1,100}",
        filename,
    ):
        raise ValueError("Invalid source filename")


def _validate_command(command: list[str]) -> list[str]:
    if (
        not isinstance(command, list)
        or not command
        or not all(isinstance(arg, str) and arg for arg in command)
    ):
        raise ValueError("Invalid execution command")

    return [
        arg.replace(LEGACY_EXECUTABLE_PATH, EXECUTABLE_PATH)
        for arg in command
    ]


def check_docker_available() -> bool:
    if not shutil.which(DOCKER_EXECUTABLE):
        return False

    try:
        result = subprocess.run(
            [DOCKER_EXECUTABLE, "info"],
            capture_output=True,
            timeout=10,
            check=False,
        )
        return result.returncode == 0
    except (OSError, subprocess.TimeoutExpired):
        return False


def check_runtime_image(image: str) -> bool:
    image = _validate_image(image)

    try:
        result = subprocess.run(
            [DOCKER_EXECUTABLE, "image", "inspect", image],
            capture_output=True,
            timeout=10,
            check=False,
        )
        return result.returncode == 0
    except (OSError, subprocess.TimeoutExpired):
        return False


def _cleanup_container(container_name: str) -> None:
    try:
        subprocess.run(
            [DOCKER_EXECUTABLE, "rm", "--force", container_name],
            capture_output=True,
            timeout=10,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        logger.exception("Sandbox cleanup failed: %s", container_name)


def _read_container_peak_memory_kb(
    container_name: str,
) -> int | None:
    """
    Read the container's actual peak memory usage.

    Supports cgroup v2 and cgroup v1.
    Returns None when the Docker image/runtime does not expose
    a readable memory counter.
    """

    memory_files = (
        "/sys/fs/cgroup/memory.peak",
        "/sys/fs/cgroup/memory/memory.max_usage_in_bytes",
    )

    for memory_file in memory_files:
        try:
            result = subprocess.run(
                [
                    DOCKER_EXECUTABLE,
                    "exec",
                    container_name,
                    "cat",
                    memory_file,
                ],
                capture_output=True,
                timeout=5,
                check=False,
            )

            if result.returncode != 0:
                continue

            value = result.stdout.decode(
                "utf-8",
                errors="replace",
            ).strip()

            if not value.isdigit():
                continue

            memory_bytes = int(value)

            return (memory_bytes + 1023) // 1024

        except (OSError, subprocess.TimeoutExpired):
            continue

    logger.warning(
        "Peak memory measurement unavailable for container %s",
        container_name,
    )
    return None


def _run_docker_exec(
    container_name: str,
    command: list[str],
    stdin: str = "",
    timeout_seconds: float = 10,
) -> SandboxResult:
    input_bytes = stdin.encode("utf-8")

    if len(input_bytes) > MAX_STDIN_BYTES:
        raise ValueError("Standard input exceeds maximum size")

    started = time.monotonic()

    try:
        process = subprocess.Popen(
            [
                DOCKER_EXECUTABLE,
                "exec",
                "-i",
                container_name,
                *command,
            ],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            shell=False,
        )

        stdout_data = bytearray()
        stderr_data = bytearray()
        output_exceeded = threading.Event()
        lock = threading.Lock()

        def read_pipe(pipe, destination):
            try:
                while True:
                    chunk = pipe.read(65536)
                    if not chunk:
                        break

                    with lock:
                        remaining = MAX_OUTPUT_BYTES - len(destination)

                        if len(chunk) > remaining:
                            if remaining > 0:
                                destination.extend(chunk[:remaining])

                            output_exceeded.set()

                            try:
                                process.kill()
                            except OSError:
                                pass

                            break

                        destination.extend(chunk)
            except (OSError, ValueError):
                pass
            finally:
                try:
                    pipe.close()
                except OSError:
                    pass

        stdout_thread = threading.Thread(
            target=read_pipe,
            args=(process.stdout, stdout_data),
            daemon=True,
        )

        stderr_thread = threading.Thread(
            target=read_pipe,
            args=(process.stderr, stderr_data),
            daemon=True,
        )

        stdout_thread.start()
        stderr_thread.start()

        def write_input():
            try:
                if process.stdin:
                    process.stdin.write(input_bytes)
                    process.stdin.flush()
                    process.stdin.close()
            except (BrokenPipeError, OSError, ValueError):
                pass

        input_thread = threading.Thread(
            target=write_input,
            daemon=True,
        )
        input_thread.start()

        timed_out = False
        deadline = time.monotonic() + timeout_seconds

        while process.poll() is None:
            if output_exceeded.is_set():
                break

            if time.monotonic() >= deadline:
                timed_out = True
                process.kill()
                break

            time.sleep(0.01)

        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait(timeout=5)

        input_thread.join(timeout=1)
        stdout_thread.join(timeout=2)
        stderr_thread.join(timeout=2)

        return SandboxResult(
            exit_code=process.returncode,
            stdout=stdout_data.decode("utf-8", errors="replace"),
            stderr=stderr_data.decode("utf-8", errors="replace"),
            execution_time_ms=int(
                (time.monotonic() - started) * 1000
            ),
            timed_out=timed_out,
            output_limited=output_exceeded.is_set(),
        )

    except OSError as exc:
        raise SandboxUnavailableError(
            f"Docker execution failed: {exc}"
        ) from exc


class SandboxSession:
    """
    One isolated Docker container for an entire submission.

    The container starts once. Compilation happens once,
    followed by separate executions for each test case.
    """

    def __init__(
        self,
        *,
        image: str,
        source_code: str,
        filename: str,
        memory_limit_mb: int,
    ):
        self.image = _validate_image(image)
        _validate_source(source_code, filename)

        if not 16 <= memory_limit_mb <= 2048:
            raise ValueError("Invalid memory limit")

        self.source_code = source_code
        self.filename = filename
        self.memory_limit_mb = memory_limit_mb
        self.container_name = "codearena-exec-" + uuid.uuid4().hex
        self.temp_directory = None
        self.started = False

    def start(self) -> None:
        if self.started:
            raise RuntimeError("Sandbox session already started")

        if not check_docker_available():
            raise SandboxUnavailableError("Docker daemon unavailable")

        if not check_runtime_image(self.image):
            raise SandboxUnavailableError(
                f"Runtime image unavailable: {self.image}"
            )

        self.temp_directory = tempfile.TemporaryDirectory(
            prefix="codearena_"
        )

        source_dir = Path(self.temp_directory.name).resolve()
        source_file = source_dir / self.filename

        source_file.write_text(
            self.source_code,
            encoding="utf-8",
        )

        try:
            os.chmod(source_file, 0o444)
            os.chmod(source_dir, 0o555)
        except OSError:
            logger.warning("Could not apply all source permissions")

        docker_command = [
            DOCKER_EXECUTABLE,
            "run",
            "-d",
            "--name",
            self.container_name,
            "--pull=never",
            "--init",
            "--network=none",
            "--read-only",
            "--cap-drop=ALL",
            "--security-opt=no-new-privileges",
            "--pids-limit=64",
            f"--memory={self.memory_limit_mb}m",
            f"--memory-swap={self.memory_limit_mb}m",
            "--cpus=1",
            "--ulimit=nofile=64:64",
            "--ulimit=nproc=64:64",
            "--user=65534:65534",
            "--tmpfs",
            "/tmp:rw,noexec,nosuid,nodev,size=64m,mode=1777",
            "--tmpfs",
            "/build:rw,nosuid,nodev,size=128m,mode=1777",
            "--mount",
            (
                f"type=bind,source={source_dir},"
                "target=/workspace,readonly"
            ),
            "--workdir=/workspace",
            "--env=HOME=/tmp",
            "--env=LANG=C.UTF-8",
            self.image,
            "sleep",
            "infinity",
        ]

        try:
            result = subprocess.run(
                docker_command,
                capture_output=True,
                timeout=15,
                check=False,
            )

            if result.returncode != 0:
                raise SandboxUnavailableError(
                    result.stderr.decode(
                        "utf-8",
                        errors="replace",
                    )[:1000]
                )

            self.started = True

        except Exception:
            self.close()
            raise

    def _attach_memory_usage(
        self,
        result: SandboxResult,
    ) -> SandboxResult:
        peak_memory_kb = _read_container_peak_memory_kb(
            self.container_name
        )

        if peak_memory_kb is not None:
            result.memory_used_kb = peak_memory_kb
            result.memory_measured = True

        return result

    def compile(self, command: list[str]) -> SandboxResult:
        if not self.started:
            raise RuntimeError("Sandbox session is not started")

        result = _run_docker_exec(
            self.container_name,
            _validate_command(command),
            timeout_seconds=MAX_EXECUTION_SECONDS
            + EXECUTION_GRACE_SECONDS,
        )

        return self._attach_memory_usage(result)

    def execute(
        self,
        command: list[str],
        stdin: str,
        time_limit_ms: int,
    ) -> SandboxResult:
        if not self.started:
            raise RuntimeError("Sandbox session is not started")

        if not 1 <= time_limit_ms <= MAX_EXECUTION_SECONDS * 1000:
            raise ValueError("Invalid execution time limit")

        result = _run_docker_exec(
            self.container_name,
            _validate_command(command),
            stdin=stdin,
            timeout_seconds=(
                time_limit_ms / 1000
            ) + EXECUTION_GRACE_SECONDS,
        )

        return self._attach_memory_usage(result)

    def close(self) -> None:
        if self.started:
            _cleanup_container(self.container_name)
            self.started = False

        if self.temp_directory is not None:
            self.temp_directory.cleanup()
            self.temp_directory = None

    def __enter__(self):
        self.start()
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.close()


def execute_in_sandbox(
    *,
    image: str,
    command: list[str],
    source_code: str,
    filename: str,
    stdin: str = "",
    time_limit_ms: int = 2000,
    memory_limit_mb: int = 256,
) -> SandboxResult:
    """
    Backward-compatible single-execution interface.
    """

    session = SandboxSession(
        image=image,
        source_code=source_code,
        filename=filename,
        memory_limit_mb=memory_limit_mb,
    )

    try:
        session.start()

        result = session.compile(command)

        if result.exit_code != 0:
            return result

        return session.execute(
            command=["/bin/sh", "-c", "exec /tmp/codearena_program"],
            stdin=stdin,
            time_limit_ms=time_limit_ms,
        )

    finally:
        session.close()
