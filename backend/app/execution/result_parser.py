from dataclasses import dataclass
from typing import Any

from app.execution.runner import ExecutionResult


@dataclass(frozen=True, slots=True)
class ParsedExecutionResult:
    status: str
    stdout: str
    stderr: str
    exit_code: int | None
    execution_time_ms: int
    message: str | None


def parse_execution_result(
    result: ExecutionResult,
) -> ParsedExecutionResult:
    """
    Normalize the low-level runner result into a consistent
    structure for the execution service.
    """

    valid_statuses = {
        "COMPLETED",
        "COMPILATION_ERROR",
        "RUNTIME_ERROR",
        "TIME_LIMIT_EXCEEDED",
        "MEMORY_LIMIT_EXCEEDED",
        "OUTPUT_LIMIT_EXCEEDED",
        "SYSTEM_ERROR",
    }

    status = result.status

    if status not in valid_statuses:
        status = "SYSTEM_ERROR"

    stdout = result.stdout or ""
    stderr = result.stderr or ""

    if status == "COMPLETED" and result.exit_code != 0:
        status = "RUNTIME_ERROR"

    if status == "COMPILATION_ERROR" and not stderr:
        stderr = "Compilation failed."

    if status == "RUNTIME_ERROR" and not stderr:
        stderr = "Program exited with an error."

    if status == "TIME_LIMIT_EXCEEDED" and not stderr:
        stderr = "Execution time limit exceeded."

    if status == "MEMORY_LIMIT_EXCEEDED" and not stderr:
        stderr = "Memory limit exceeded."

    return ParsedExecutionResult(
        status=status,
        stdout=stdout,
        stderr=stderr,
        exit_code=result.exit_code,
        execution_time_ms=max(0, result.execution_time_ms),
        message=result.message,
    )


def normalize_output(output: str | None) -> str:
    """
    Normalize output for test-case comparison.

    Removes trailing whitespace and standardizes line endings.
    """

    if output is None:
        return ""

    return output.replace("\r\n", "\n").replace("\r", "\n").strip()


def compare_outputs(
    actual_output: str | None,
    expected_output: str | None,
) -> bool:
    """
    Compare actual and expected output after normalization.
    """

    actual = normalize_output(actual_output)
    expected = normalize_output(expected_output)

    return actual == expected


def execution_result_to_dict(
    result: ParsedExecutionResult,
) -> dict[str, Any]:
    """
    Convert the parsed result into a JSON-compatible dictionary.
    """

    return {
        "status": result.status,
        "stdout": result.stdout,
        "stderr": result.stderr,
        "exit_code": result.exit_code,
        "execution_time_ms": result.execution_time_ms,
        "message": result.message,
    }