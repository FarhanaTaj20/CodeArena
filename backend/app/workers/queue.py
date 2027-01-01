import logging
from uuid import UUID

from app.db.redis import get_redis
from app.workers.celery_app import celery_app


logger = logging.getLogger("codearena.queue")

DISPATCH_LOCK_PREFIX = "codearena:submission:dispatched:"
DISPATCH_LOCK_TTL = 300

PROCESS_SUBMISSION_TASK = (
    "app.workers.tasks.submission_tasks.process_submission"
)


def publish_submission(submission_id: UUID) -> bool:
    """
    Publish a submission ID to Celery.

    PostgreSQL remains the source of truth.
    Redis locks reduce repeated publishing.
    """

    submission_id_str = str(submission_id)
    lock_key = f"{DISPATCH_LOCK_PREFIX}{submission_id_str}"

    redis_client = get_redis()

    try:
        # Prevent unnecessary duplicate publishing.
        lock_acquired = redis_client.set(
            lock_key,
            "1",
            nx=True,
            ex=DISPATCH_LOCK_TTL,
        )

        if not lock_acquired:
            return False

        celery_app.send_task(
            PROCESS_SUBMISSION_TASK,
            args=[submission_id_str],
            queue="codearena.submissions",
        )

        logger.info(
            "Submission %s published to execution queue.",
            submission_id_str,
        )

        return True

    except Exception:
        # If publishing fails, release the lock so recovery
        # can retry without waiting for the TTL.
        try:
            redis_client.delete(lock_key)
        except Exception:
            logger.exception(
                "Could not release dispatch lock for submission %s.",
                submission_id_str,
            )

        logger.exception(
            "Failed to publish submission %s.",
            submission_id_str,
        )

        return False


def release_submission_dispatch_lock(submission_id: UUID) -> None:
    """
    Called by the execution worker after successfully claiming
    a submission.
    """

    lock_key = f"{DISPATCH_LOCK_PREFIX}{submission_id}"

    try:
        get_redis().delete(lock_key)
    except Exception:
        logger.exception(
            "Could not release dispatch lock for submission %s.",
            submission_id,
        )