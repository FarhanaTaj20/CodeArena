
import logging
from uuid import UUID

from celery import shared_task
from sqlalchemy import select

from app.db.session import SessionLocal
from app.models import Submission, SubmissionStatus
from app.workers.queue import (
    publish_submission,
    release_submission_dispatch_lock,
)
from app.workers.worker_service import (
    get_worker_id,
    recover_abandoned_submissions,
)

logger = logging.getLogger(__name__)

DISPATCH_BATCH_SIZE = 100


@shared_task(
    name="app.workers.tasks.submission_tasks.dispatch_queued_submissions",
    ignore_result=True,
)
def dispatch_queued_submissions():
    """Recover abandoned executions and dispatch queued submissions."""
    recovered = 0
    published = 0

    try:
        recovered = recover_abandoned_submissions()
    except Exception:
        logger.exception("Failed to recover abandoned submissions")

    with SessionLocal() as db:
        submission_ids = db.execute(
            select(Submission.id)
            .where(Submission.status == SubmissionStatus.QUEUED)
            .order_by(Submission.submitted_at.asc())
            .limit(DISPATCH_BATCH_SIZE)
        ).scalars().all()

    for submission_id in submission_ids:
        try:
            if publish_submission(submission_id):
                published += 1
        except Exception:
            logger.exception(
                "Failed to dispatch submission %s",
                submission_id,
            )

    logger.info(
        "Submission dispatcher completed: recovered=%s published=%s",
        recovered,
        published,
    )

    return {
        "recovered": recovered,
        "published": published,
    }


@shared_task(
    bind=True,
    name="app.workers.tasks.submission_tasks.process_submission",
    acks_late=True,
    reject_on_worker_lost=True,
    ignore_result=True,
)
def process_submission(self, submission_id: str):
    """Celery entry point for submission execution."""
    try:
        parsed_id = UUID(submission_id)
    except (ValueError, TypeError, AttributeError):
        logger.error("Invalid submission ID received: %s", submission_id)
        return {"status": "invalid_submission_id"}

    try:
        from app.execution.engine import execute_submission
    except ImportError:
        logger.exception(
            "Execution engine unavailable for submission %s",
            parsed_id,
        )
        release_submission_dispatch_lock(parsed_id)
        return {
            "status": "deferred",
            "reason": "execution_engine_not_ready",
        }

    worker_id = get_worker_id()

    try:
        result = execute_submission(
            submission_id=parsed_id,
            worker_id=worker_id,
        )

        logger.info("Submission execution finished: %s", parsed_id)

        return {
            "status": "processed",
            "submission_id": str(parsed_id),
            "result": (
                result
                if isinstance(result, (str, int, float, bool, type(None)))
                else None
            ),
        }

    except Exception:
        logger.exception(
            "Unexpected execution failure for submission %s",
            parsed_id,
        )
        raise

    finally:
        release_submission_dispatch_lock(parsed_id)
