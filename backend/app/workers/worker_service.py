
import errno
import logging
import os
import socket
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import func, select

from app.db.session import SessionLocal
from app.models import (
    ExecutionAttempt,
    ExecutionAttemptStatus,
    Submission,
    SubmissionEvent,
    SubmissionStatus,
)

logger = logging.getLogger(__name__)

# Maximum number of execution attempts allowed for one submission.
MAX_EXECUTION_ATTEMPTS = 3

# Maximum number of stale attempts inspected in one recovery pass.
RECOVERY_BATCH_SIZE = 100


def get_worker_id() -> str:
    return f"{socket.gethostname()}:{os.getpid()}"


def _worker_process_is_alive(worker_id: str | None) -> bool:
    """
    Determine whether a worker process is alive.

    Recovery is intentionally limited to workers on this machine.
    A remote worker cannot safely be checked using the local process table.
    """
    if not worker_id:
        return True

    try:
        hostname, pid_value = worker_id.rsplit(":", 1)
        pid = int(pid_value)
    except (ValueError, AttributeError):
        return True

    if hostname != socket.gethostname():
        return True

    if pid <= 0:
        return True

    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False
    except PermissionError:
        # The process exists, but this process cannot inspect it.
        return True
    except OSError as exc:
        if exc.errno == errno.ESRCH:
            return False

        # Unknown OS errors must not cause an active worker to be
        # incorrectly considered dead.
        return True


def recover_abandoned_submissions(
    limit: int = RECOVERY_BATCH_SIZE,
) -> int:
    """
    Recover RUNNING submissions whose local worker process has died.

    A recovered submission is returned to QUEUED so another worker can
    claim it. After MAX_EXECUTION_ATTEMPTS, it becomes INTERNAL_ERROR.

    Remote workers and unverifiable worker IDs are left untouched.

    Returns the number of recovered submissions.
    """
    recovered_count = 0
    now = datetime.now(timezone.utc)

    with SessionLocal() as db:
        with db.begin():
            attempt_ids = db.execute(
                select(ExecutionAttempt.id)
                .where(
                    ExecutionAttempt.status == ExecutionAttemptStatus.RUNNING,
                    ExecutionAttempt.worker_id.is_not(None),
                )
                .order_by(ExecutionAttempt.created_at.asc())
                .limit(limit)
            ).scalars().all()

            for attempt_id in attempt_ids:
                attempt = db.execute(
                    select(ExecutionAttempt)
                    .where(ExecutionAttempt.id == attempt_id)
                    .with_for_update(skip_locked=True)
                ).scalar_one_or_none()

                if attempt is None:
                    continue

                if attempt.status != ExecutionAttemptStatus.RUNNING:
                    continue

                if _worker_process_is_alive(attempt.worker_id):
                    continue

                submission = db.execute(
                    select(Submission)
                    .where(Submission.id == attempt.submission_id)
                    .with_for_update()
                ).scalar_one_or_none()

                if submission is None:
                    logger.warning(
                        "Submission %s missing for abandoned attempt %s",
                        attempt.submission_id,
                        attempt.id,
                    )
                    continue

                if submission.status != SubmissionStatus.RUNNING:
                    continue

                attempt.status = ExecutionAttemptStatus.FAILED
                attempt.completed_at = now
                attempt.retry_count = (attempt.retry_count or 0) + 1
                attempt.failure_reason = (
                    "Execution worker process terminated unexpectedly."
                )

                if attempt.attempt_number < MAX_EXECUTION_ATTEMPTS:
                    previous_status = submission.status

                    submission.status = SubmissionStatus.QUEUED
                    submission.started_at = None
                    submission.completed_at = None

                    event_type = "worker_recovered"
                    new_status = SubmissionStatus.QUEUED
                    message = (
                        "Abandoned execution recovered and returned to queue."
                    )
                else:
                    previous_status = submission.status

                    submission.status = SubmissionStatus.INTERNAL_ERROR
                    submission.completed_at = now

                    event_type = "worker_recovery_exhausted"
                    new_status = SubmissionStatus.INTERNAL_ERROR
                    message = (
                        "Execution stopped because the maximum number "
                        "of attempts was exhausted."
                    )

                db.add(
                    SubmissionEvent(
                        submission_id=submission.id,
                        event_type=event_type,
                        previous_status=previous_status,
                        new_status=new_status,
                        message=message,
                        event_data={
                            "attempt_id": str(attempt.id),
                            "attempt_number": attempt.attempt_number,
                            "worker_id": attempt.worker_id,
                            "retry_count": attempt.retry_count,
                            "max_attempts": MAX_EXECUTION_ATTEMPTS,
                        },
                    )
                )

                recovered_count += 1

                logger.warning(
                    "Recovered abandoned submission %s; attempt %s; "
                    "new status %s",
                    submission.id,
                    attempt.attempt_number,
                    submission.status.value,
                )

    if recovered_count:
        logger.info(
            "Recovered %s abandoned submission(s)",
            recovered_count,
        )

    return recovered_count


def claim_submission(
    submission_id: UUID,
    worker_id: str | None = None,
) -> tuple[UUID, UUID] | None:
    """
    Atomically claim a queued submission.

    First attempts conservative recovery of abandoned local workers.

    Returns (submission_id, attempt_id), or None if another worker
    has already claimed it or it is not queued.
    """
    worker_id = worker_id or get_worker_id()

    # Recover abandoned work before attempting to claim this submission.
    recover_abandoned_submissions()

    with SessionLocal() as db:
        with db.begin():
            submission = db.execute(
                select(Submission)
                .where(Submission.id == submission_id)
                .with_for_update()
            ).scalar_one_or_none()

            if submission is None:
                logger.warning("Submission %s not found", submission_id)
                return None

            if submission.status != SubmissionStatus.QUEUED:
                logger.info(
                    "Submission %s is already %s",
                    submission_id,
                    submission.status.value,
                )
                return None

            current_attempt = db.execute(
                select(
                    func.coalesce(
                        func.max(ExecutionAttempt.attempt_number),
                        0,
                    )
                ).where(
                    ExecutionAttempt.submission_id == submission_id
                )
            ).scalar_one()

            if current_attempt >= MAX_EXECUTION_ATTEMPTS:
                now = datetime.now(timezone.utc)

                submission.status = SubmissionStatus.INTERNAL_ERROR
                submission.completed_at = now

                db.add(
                    SubmissionEvent(
                        submission_id=submission_id,
                        event_type="execution_attempts_exhausted",
                        previous_status=SubmissionStatus.QUEUED,
                        new_status=SubmissionStatus.INTERNAL_ERROR,
                        message=(
                            "Submission cannot be claimed because the "
                            "maximum execution attempts were exhausted."
                        ),
                        event_data={
                            "attempt_count": current_attempt,
                            "max_attempts": MAX_EXECUTION_ATTEMPTS,
                        },
                    )
                )

                logger.error(
                    "Submission %s exhausted its execution attempts",
                    submission_id,
                )
                return None

            now = datetime.now(timezone.utc)
            next_attempt_number = current_attempt + 1

            attempt = ExecutionAttempt(
                submission_id=submission_id,
                attempt_number=next_attempt_number,
                status=ExecutionAttemptStatus.RUNNING,
                worker_id=worker_id,
                retry_count=0,
                started_at=now,
            )

            submission.status = SubmissionStatus.RUNNING
            submission.started_at = now
            submission.completed_at = None

            db.add(attempt)
            db.flush()

            attempt_id = attempt.id

            db.add(
                SubmissionEvent(
                    submission_id=submission_id,
                    event_type="worker_started",
                    previous_status=SubmissionStatus.QUEUED,
                    new_status=SubmissionStatus.RUNNING,
                    message="Submission claimed by execution worker",
                    event_data={
                        "worker_id": worker_id,
                        "attempt_number": next_attempt_number,
                        "attempt_id": str(attempt_id),
                    },
                )
            )

            db.flush()

        logger.info(
            "Claimed submission %s with attempt %s",
            submission_id,
            attempt_id,
        )

        return submission_id, attempt_id
