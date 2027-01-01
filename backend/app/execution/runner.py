
import subprocess
import tempfile
import time
import uuid
from dataclasses import dataclass
from pathlib import Path

from app.execution.languages import get_language_config
from app.execution.resource_limits import get_resource_limits


@dataclass(frozen=True, slots=True)
class ExecutionResult:
    status: str
    stdout: str
    stderr: str
    exit_code: int | None
    execution_time_ms: int
    message: str | None = None


class CodeRunner:
    def __init__(self, docker_executable: str = "docker"):
        self.docker_executable = docker_executable

    def run(
        self,
        source_code: str,
        language_slug: str,
        input_data: str = "",
        time_limit_ms: int | None = None,
        memory_limit_mb: int | None = None,
    ) -> ExecutionResult:

        if not isinstance(source_code, str) or not source_code.strip():
            return ExecutionResult(
                status="COMPILATION_ERROR",
                stdout="",
                stderr="Source code cannot be empty.",
                exit_code=None,
                execution_time_ms=0,
                message="Empty source code.",
            )

        if len(source_code.encode("utf-8")) > 1_000_000:
            return ExecutionResult(
                status="SYSTEM_ERROR",
                stdout="",
                stderr="Source code exceeds the size limit.",
                exit_code=None,
                execution_time_ms=0,
                message="Source code too large.",
            )

        if not isinstance(input_data, str):
            return ExecutionResult(
                status="SYSTEM_ERROR",
                stdout="",
                stderr="Input data must be a string.",
                exit_code=None,
                execution_time_ms=0,
                message="Invalid input data.",
            )

        try:
            language = get_language_config(language_slug)
            limits = get_resource_limits(
                time_limit_ms=time_limit_ms,
                memory_limit_mb=memory_limit_mb,
            )
        except ValueError as exc:
            return ExecutionResult(
                status="SYSTEM_ERROR",
                stdout="",
                stderr=str(exc),
                exit_code=None,
                execution_time_ms=0,
                message=str(exc),
            )

        container_name = f"codearena-{uuid.uuid4().hex[:16]}"

        with tempfile.TemporaryDirectory(prefix="codearena_") as temp_dir:
            workspace = Path(temp_dir)
            source_file = workspace / language.source_filename

            try:
                source_file.write_text(source_code, encoding="utf-8")
            except OSError as exc:
                return ExecutionResult(
                    status="SYSTEM_ERROR",
                    stdout="",
                    stderr=str(exc),
                    exit_code=None,
                    execution_time_ms=0,
                    message="Could not prepare source file.",
                )

            command = self._build_docker_command(
                language=language,
                workspace=workspace,
                limits=limits,
                container_name=container_name,
            )

            started_at = time.perf_counter()

            try:
                process = subprocess.run(
                    command,
                    input=input_data,
                    capture_output=True,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    timeout=(limits.time_limit_ms / 1000) + 10,
                    check=False,
                    shell=False,
                )

                elapsed_ms = int(
                    (time.perf_counter() - started_at) * 1000
                )

            except subprocess.TimeoutExpired:
                self._remove_container(container_name)

                return ExecutionResult(
                    status="TIME_LIMIT_EXCEEDED",
                    stdout="",
                    stderr="Execution exceeded the allowed time.",
                    exit_code=None,
                    execution_time_ms=limits.time_limit_ms,
                    message="Time limit exceeded.",
                )

            except FileNotFoundError:
                return ExecutionResult(
                    status="SYSTEM_ERROR",
                    stdout="",
                    stderr="Docker executable was not found.",
                    exit_code=None,
                    execution_time_ms=0,
                    message="Docker is not installed or unavailable.",
                )

            except OSError as exc:
                return ExecutionResult(
                    status="SYSTEM_ERROR",
                    stdout="",
                    stderr=str(exc),
                    exit_code=None,
                    execution_time_ms=0,
                    message="Could not start execution container.",
                )

            finally:
                self._remove_container(container_name)

            stdout = process.stdout or ""
            stderr = process.stderr or ""

            stdout_bytes = stdout.encode("utf-8", errors="replace")
            stderr_bytes = stderr.encode("utf-8", errors="replace")

            if (
                len(stdout_bytes) > limits.output_limit_bytes
                or len(stderr_bytes) > limits.output_limit_bytes
            ):
                return ExecutionResult(
                    status="OUTPUT_LIMIT_EXCEEDED",
                    stdout=stdout[:limits.output_limit_bytes],
                    stderr=stderr[:limits.output_limit_bytes],
                    exit_code=process.returncode,
                    execution_time_ms=elapsed_ms,
                    message="Output limit exceeded.",
                )

            if process.returncode != 0:
                if (
                    language.compiler_command
                    and "COMPILATION_FAILED" in stderr
                ):
                    result_status = "COMPILATION_ERROR"
                elif process.returncode in {124, 137, 143}:
                    result_status = "TIME_LIMIT_EXCEEDED"
                else:
                    result_status = "RUNTIME_ERROR"

                return ExecutionResult(
                    status=result_status,
                    stdout=stdout,
                    stderr=stderr,
                    exit_code=process.returncode,
                    execution_time_ms=elapsed_ms,
                    message=(
                        "Compilation failed."
                        if result_status == "COMPILATION_ERROR"
                        else "Program did not finish successfully."
                    ),
                )

            return ExecutionResult(
                status="COMPLETED",
                stdout=stdout,
                stderr=stderr,
                exit_code=process.returncode,
                execution_time_ms=elapsed_ms,
            )

    def _build_docker_command(
        self,
        language,
        workspace: Path,
        limits,
        container_name: str,
    ) -> list[str]:

        if language.compiler_command:
            compile_command = " ".join(language.compiler_command)
            run_command = " ".join(language.execution_command)

            container_command = [
                "sh",
                "-c",
                (
                    f"{compile_command} "
                    "|| { echo COMPILATION_FAILED >&2; exit 1; }; "
                    f"exec {run_command}"
                ),
            ]
        else:
            container_command = list(language.execution_command)

        return [
            self.docker_executable,
            "run",
            "--interactive",
            "--name",
            container_name,
            "--rm",
            "--network",
            "none",
            "--memory",
            f"{limits.memory_limit_mb}m",
            "--memory-swap",
            f"{limits.memory_limit_mb}m",
            "--cpus",
            str(limits.cpu_limit),
            "--pids-limit",
            str(limits.max_processes),
            "--cap-drop",
            "ALL",
            "--security-opt",
            "no-new-privileges",
            "--read-only",
            "--tmpfs",
            "/tmp:rw,noexec,nosuid,size=64m",
            "--mount",
            (
                f"type=bind,source={workspace.resolve()},"
                "target=/workspace"
            ),
            "--workdir",
            "/workspace",
            language.docker_image,
            *container_command,
        ]

    def _remove_container(self, container_name: str) -> None:
        try:
            subprocess.run(
                [
                    self.docker_executable,
                    "rm",
                    "-f",
                    container_name,
                ],
                capture_output=True,
                timeout=5,
                check=False,
            )
        except (OSError, subprocess.TimeoutExpired):
            pass


def run_code(
    source_code: str,
    language_slug: str,
    input_data: str = "",
    time_limit_ms: int | None = None,
    memory_limit_mb: int | None = None,
) -> ExecutionResult:

    runner = CodeRunner()

    return runner.run(
        source_code=source_code,
        language_slug=language_slug,
        input_data=input_data,
        time_limit_ms=time_limit_ms,
        memory_limit_mb=memory_limit_mb,
    )
