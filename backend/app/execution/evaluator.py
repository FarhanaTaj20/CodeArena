from dataclasses import dataclass
from typing import Any, Iterable, Mapping

from app.execution.runner import run_code, ExecutionResult
from app.execution.result_parser import (
    compare_outputs,
    parse_execution_result,
)


@dataclass(frozen=True, slots=True)
class TestCaseResult:
    test_case_number: int
    status: str
    input_data: str
    expected_output: str
    actual_output: str
    stderr: str
    execution_time_ms: int
    passed: bool


@dataclass(frozen=True, slots=True)
class EvaluationResult:
    status: str
    total_test_cases: int
    passed_test_cases: int
    failed_test_cases: int
    total_execution_time_ms: int
    test_case_results: tuple[TestCaseResult, ...]


def evaluate_test_cases(
    source_code: str,
    language_slug: str,
    test_cases: Iterable[Mapping[str, Any]],
    time_limit_ms: int | None = None,
    memory_limit_mb: int | None = None,
) -> EvaluationResult:
    results: list[TestCaseResult] = []

    for index, test_case in enumerate(test_cases, start=1):
        input_data = str(test_case.get("input_data") or "")
        expected_output = str(test_case.get("expected_output") or "")

        execution: ExecutionResult = run_code(
            source_code=source_code,
            language_slug=language_slug,
            input_data=input_data,
            time_limit_ms=time_limit_ms,
            memory_limit_mb=memory_limit_mb,
        )

        parsed = parse_execution_result(execution)

        passed = (
            parsed.status == "COMPLETED"
            and compare_outputs(
                parsed.stdout,
                expected_output,
            )
        )

        if parsed.status != "COMPLETED":
            case_status = parsed.status
        elif passed:
            case_status = "ACCEPTED"
        else:
            case_status = "WRONG_ANSWER"

        results.append(
            TestCaseResult(
                test_case_number=index,
                status=case_status,
                input_data=input_data,
                expected_output=expected_output,
                actual_output=parsed.stdout,
                stderr=parsed.stderr,
                execution_time_ms=parsed.execution_time_ms,
                passed=passed,
            )
        )

        # Stop after a compilation or system error.
        if parsed.status in {
            "COMPILATION_ERROR",
            "SYSTEM_ERROR",
        }:
            break

    total = len(results)
    passed_count = sum(1 for result in results if result.passed)
    failed_count = total - passed_count
    total_time = sum(
        result.execution_time_ms for result in results
    )

    if total == 0:
        overall_status = "SYSTEM_ERROR"
    elif any(
        result.status == "COMPILATION_ERROR"
        for result in results
    ):
        overall_status = "COMPILATION_ERROR"
    elif any(
        result.status == "SYSTEM_ERROR"
        for result in results
    ):
        overall_status = "SYSTEM_ERROR"
    elif any(
        result.status == "TIME_LIMIT_EXCEEDED"
        for result in results
    ):
        overall_status = "TIME_LIMIT_EXCEEDED"
    elif any(
        result.status == "MEMORY_LIMIT_EXCEEDED"
        for result in results
    ):
        overall_status = "MEMORY_LIMIT_EXCEEDED"
    elif any(
        result.status == "OUTPUT_LIMIT_EXCEEDED"
        for result in results
    ):
        overall_status = "OUTPUT_LIMIT_EXCEEDED"
    elif any(
        result.status == "RUNTIME_ERROR"
        for result in results
    ):
        overall_status = "RUNTIME_ERROR"
    elif passed_count == total:
        overall_status = "ACCEPTED"
    else:
        overall_status = "WRONG_ANSWER"

    return EvaluationResult(
        status=overall_status,
        total_test_cases=total,
        passed_test_cases=passed_count,
        failed_test_cases=failed_count,
        total_execution_time_ms=total_time,
        test_case_results=tuple(results),
    )