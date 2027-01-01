import logging
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import func

from app.db.session import SessionLocal
from app.execution.evaluator import evaluate_test_cases
from app.models.execution_attempt import (
    ExecutionAttempt,
    ExecutionAttemptStatus,
)
from app.models.problem import Problem
from app.models.problem_test_case import ProblemTestCase
from app.models.programming_language import ProgrammingLanguage
from app.models.submission import Submission, SubmissionStatus
from app.models.submission_result import (
    SubmissionResult,
    SubmissionVerdict,
)
from app.models.submission_test_result import (
    SubmissionTestResult,
    TestCaseVerdict,
)

logger = logging.getLogger("codearena.execution")


STATUS_MAP = {
    "ACCEPTED": SubmissionStatus.ACCEPTED,
    "WRONG_ANSWER": SubmissionStatus.WRONG_ANSWER,
    "TIME_LIMIT_EXCEEDED": SubmissionStatus.TIME_LIMIT_EXCEEDED,
    "MEMORY_LIMIT_EXCEEDED": SubmissionStatus.MEMORY_LIMIT_EXCEEDED,
    "RUNTIME_ERROR": SubmissionStatus.RUNTIME_ERROR,
    "COMPILATION_ERROR": SubmissionStatus.COMPILE_ERROR,
    "SYSTEM_ERROR": SubmissionStatus.INTERNAL_ERROR,
    "OUTPUT_LIMIT_EXCEEDED": SubmissionStatus.INTERNAL_ERROR,
}

VERDICT_MAP = {
    "ACCEPTED": SubmissionVerdict.ACCEPTED,
    "WRONG_ANSWER": SubmissionVerdict.WRONG_ANSWER,
    "TIME_LIMIT_EXCEEDED": SubmissionVerdict.TIME_LIMIT_EXCEEDED,
    "MEMORY_LIMIT_EXCEEDED": SubmissionVerdict.MEMORY_LIMIT_EXCEEDED,
    "RUNTIME_ERROR": SubmissionVerdict.RUNTIME_ERROR,
    "COMPILATION_ERROR": SubmissionVerdict.COMPILE_ERROR,
    "SYSTEM_ERROR": SubmissionVerdict.INTERNAL_ERROR,
    "OUTPUT_LIMIT_EXCEEDED": SubmissionVerdict.INTERNAL_ERROR,
}

TEST_VERDICT_MAP = {
    "ACCEPTED": TestCaseVerdict.ACCEPTED,
    "WRONG_ANSWER": TestCaseVerdict.WRONG_ANSWER,
    "TIME_LIMIT_EXCEEDED": TestCaseVerdict.TIME_LIMIT_EXCEEDED,
    "MEMORY_LIMIT_EXCEEDED": TestCaseVerdict.MEMORY_LIMIT_EXCEEDED,
    "RUNTIME_ERROR": TestCaseVerdict.RUNTIME_ERROR,
    "COMPILATION_ERROR": TestCaseVerdict.INTERNAL_ERROR,
    "SYSTEM_ERROR": TestCaseVerdict.INTERNAL_ERROR,
    "OUTPUT_LIMIT_EXCEEDED": TestCaseVerdict.INTERNAL_ERROR,
}


def _now():
    return datetime.now(timezone.utc)


def _save_internal_error(db, submission, attempt, message):
    now = _now()

    submission.status = SubmissionStatus.INTERNAL_ERROR
    submission.completed_at = now

    attempt.status = ExecutionAttemptStatus.FAILED
    attempt.completed_at = now
    attempt.failure_reason = str(message)[:500]

    result = (
        db.query(SubmissionResult)
        .filter(SubmissionResult.submission_id == submission.id)
        .first()
    )

    if result is None:
        result = SubmissionResult(
            submission_id=submission.id,
            verdict=SubmissionVerdict.INTERNAL_ERROR,
            total_test_cases=0,
            passed_test_cases=0,
            execution_time_ms=0,
            memory_used_kb=0,
            score=0,
            error_message=str(message)[:1000],
        )
        db.add(result)
    else:
        result.verdict = SubmissionVerdict.INTERNAL_ERROR
        result.total_test_cases = 0
        result.passed_test_cases = 0
        result.execution_time_ms = 0
        result.memory_used_kb = 0
        result.score = 0
        result.error_message = str(message)[:1000]

    db.commit()


def execute_submission(
    submission_id: UUID,
    worker_id: str | None = None,
):
    with SessionLocal() as db:
        submission = (
            db.query(Submission)
            .filter(Submission.id == submission_id)
            .with_for_update()
            .first()
        )

        if submission is None:
            logger.warning("Submission %s not found.", submission_id)
            return "not_found"

        if submission.status != SubmissionStatus.QUEUED:
            return submission.status.value

        language = db.get(
            ProgrammingLanguage,
            submission.language_id,
        )
        problem = db.get(Problem, submission.problem_id)

        if language is None or not language.is_enabled:
            return _finish_without_attempt(
                db,
                submission,
                "Programming language is unavailable.",
            )

        if problem is None:
            return _finish_without_attempt(
                db,
                submission,
                "Problem was not found.",
            )

        test_cases = (
            db.query(ProblemTestCase)
            .filter(
                ProblemTestCase.problem_id == problem.id,
                ProblemTestCase.is_active.is_(True),
            )
            .order_by(ProblemTestCase.test_number.asc())
            .all()
        )

        if not test_cases:
            return _finish_without_attempt(
                db,
                submission,
                "No active test cases are configured.",
            )

        previous_attempt = (
            db.query(func.max(ExecutionAttempt.attempt_number))
            .filter(ExecutionAttempt.submission_id == submission.id)
            .scalar()
        ) or 0

        now = _now()

        attempt = ExecutionAttempt(
            submission_id=submission.id,
            attempt_number=previous_attempt + 1,
            status=ExecutionAttemptStatus.RUNNING,
            worker_id=worker_id,
            retry_count=previous_attempt,
            started_at=now,
        )

        submission.status = SubmissionStatus.RUNNING
        submission.started_at = submission.started_at or now

        db.add(attempt)
        db.commit()
        db.refresh(attempt)

        try:
            evaluation = evaluate_test_cases(
                source_code=submission.source_code,
                language_slug=language.slug,
                test_cases=[
                    {
                        "input_data": case.input_data,
                        "expected_output": case.expected_output,
                    }
                    for case in test_cases
                ],
                time_limit_ms=problem.time_limit_ms,
                memory_limit_mb=problem.memory_limit_mb,
            )

            final_status = STATUS_MAP.get(
                evaluation.status,
                SubmissionStatus.INTERNAL_ERROR,
            )
            final_verdict = VERDICT_MAP.get(
                evaluation.status,
                SubmissionVerdict.INTERNAL_ERROR,
            )

            now = _now()
            submission.status = final_status
            submission.completed_at = now

            attempt.status = ExecutionAttemptStatus.COMPLETED
            attempt.completed_at = now
            attempt.execution_time_ms = min(
                evaluation.total_execution_time_ms,
                2_147_483_647,
            )
            attempt.memory_used_kb = 0

            db.query(SubmissionTestResult).filter(
                SubmissionTestResult.submission_id == submission.id
            ).delete(synchronize_session=False)

            old_result = (
                db.query(SubmissionResult)
                .filter(
                    SubmissionResult.submission_id == submission.id
                )
                .first()
            )

            if old_result:
                db.delete(old_result)
                db.flush()

            total = evaluation.total_test_cases
            passed = evaluation.passed_test_cases
            score = round((passed / total) * 100) if total else 0

            db.add(
                SubmissionResult(
                    submission_id=submission.id,
                    verdict=final_verdict,
                    total_test_cases=total,
                    passed_test_cases=passed,
                    execution_time_ms=min(
                        evaluation.total_execution_time_ms,
                        2_147_483_647,
                    ),
                    memory_used_kb=0,
                    score=score,
                    error_message=(
                        "Execution failed."
                        if final_verdict == SubmissionVerdict.INTERNAL_ERROR
                        else None
                    ),
                )
            )

            for case_result in evaluation.test_case_results:
                db.add(
                    SubmissionTestResult(
                        submission_id=submission.id,
                        test_case_number=case_result.test_case_number,
                        verdict=TEST_VERDICT_MAP.get(
                            case_result.status,
                            TestCaseVerdict.INTERNAL_ERROR,
                        ),
                        execution_time_ms=min(
                            max(case_result.execution_time_ms, 0),
                            2_147_483_647,
                        ),
                        memory_used_kb=0,
                        score=1 if case_result.passed else 0,
                    )
                )

            db.commit()

            logger.info(
                "Submission %s completed: %s (%s/%s)",
                submission.id,
                final_verdict.value,
                passed,
                total,
            )

            return final_verdict.value

        except Exception:
            logger.exception(
                "Execution failed for submission %s.",
                submission.id,
            )
            db.rollback()

            submission = db.get(Submission, submission_id)
            attempt = db.get(ExecutionAttempt, attempt.id)

            if submission and attempt:
                _save_internal_error(
                    db,
                    submission,
                    attempt,
                    "Internal execution service error.",
                )

            return "internal_error"


def _finish_without_attempt(db, submission, message):
    now = _now()
    submission.status = SubmissionStatus.INTERNAL_ERROR
    submission.completed_at = now

    db.add(
        SubmissionResult(
            submission_id=submission.id,
            verdict=SubmissionVerdict.INTERNAL_ERROR,
            total_test_cases=0,
            passed_test_cases=0,
            execution_time_ms=0,
            memory_used_kb=0,
            score=0,
            error_message=message[:1000],
        )
    )

    db.commit()
    logger.error(
        "Submission %s could not execute: %s",
        submission.id,
        message,
    )
    return "internal_error"