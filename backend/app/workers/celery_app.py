
from celery import Celery
from celery.schedules import schedule
from kombu import Queue

from app.core.config import settings


celery_app = Celery(
    "codearena",
    broker=settings.REDIS_URL,
    include=[
        "app.workers.tasks.submission_tasks",
        "app.workers.tasks.contest_tasks",
    ],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",

    task_ignore_result=True,

    task_acks_late=True,
    task_reject_on_worker_lost=True,
    worker_prefetch_multiplier=1,
    task_track_started=True,

    broker_connection_timeout=5,
    broker_connection_retry_on_startup=True,
    broker_pool_limit=10,

    broker_transport_options={
        "visibility_timeout": 3600,
    },

    task_default_queue="codearena.submissions",
    task_queues=(
        Queue("codearena.submissions"),
        Queue("codearena.maintenance"),
    ),

    task_routes={
        "app.workers.tasks.submission_tasks.process_submission": {
            "queue": "codearena.submissions",
        },
        "app.workers.tasks.submission_tasks.dispatch_queued_submissions": {
            "queue": "codearena.maintenance",
        },
        "app.workers.tasks.contest_tasks.run_contest_automation": {
            "queue": "codearena.maintenance",
        },
    },

    timezone="UTC",
    enable_utc=True,

    beat_schedule={
        "dispatch-pending-submissions": {
            "task": (
                "app.workers.tasks.submission_tasks."
                "dispatch_queued_submissions"
            ),
            "schedule": schedule(run_every=10.0),
            "options": {
                "queue": "codearena.maintenance",
            },
        },
        "run-contest-automation": {
            "task": (
                "app.workers.tasks.contest_tasks."
                "run_contest_automation"
            ),
            "schedule": schedule(run_every=30.0),
            "options": {
                "queue": "codearena.maintenance",
            },
        },
    },
)
