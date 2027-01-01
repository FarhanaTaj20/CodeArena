
import calendar
import logging
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from celery import shared_task
from sqlalchemy import or_, select

from app.db.session import SessionLocal
from app.models.contest import Contest, ContestStatus, ContestType
from app.models.contest_problem import ContestProblem
from app.models.contest_problem_snapshot import ContestProblemSnapshot
from app.models.contest_schedule_config import (
    ContestRecurrence,
    ContestScheduleConfig,
)
from app.models.contest_schedule_run import (
    ContestScheduleRun,
    ContestScheduleRunStatus,
)
from app.services.contest_standing_service import (
    recalculate_contest_standings,
)
from app.services.rating_service import apply_contest_ratings

logger = logging.getLogger(__name__)

SCHEDULE_BATCH_SIZE = 100


def _utc_now():
    return datetime.now(timezone.utc)


def _get_timezone(config):
    try:
        return ZoneInfo(config.timezone or "UTC")
    except (ZoneInfoNotFoundError, ValueError):
        logger.warning(
            "Invalid schedule timezone %r; using UTC",
            config.timezone,
        )
        return ZoneInfo("UTC")


def _schedule_time(config):
    hour = max(0, min(23, config.hour or 0))
    minute = max(0, min(59, config.minute or 0))
    return hour, minute


def _advance_schedule(current, config):
    tz = _get_timezone(config)
    local = current.astimezone(tz)

    hour, minute = _schedule_time(config)
    recurrence = config.recurrence

    if recurrence == ContestRecurrence.ONCE:
        return None

    if recurrence == ContestRecurrence.DAILY:
        next_date = local + timedelta(days=config.interval_value)

    elif recurrence == ContestRecurrence.WEEKLY:
        next_date = local + timedelta(weeks=config.interval_value)

        if config.day_of_week is not None:
            days_ahead = (
                config.day_of_week - next_date.weekday()
            ) % 7
            next_date += timedelta(days=days_ahead)

    elif recurrence == ContestRecurrence.MONTHLY:
        month_index = (
            local.year * 12
            + local.month - 1
            + config.interval_value
        )

        year, month_zero = divmod(month_index, 12)
        month = month_zero + 1

        day = min(
            config.day_of_month or local.day,
            calendar.monthrange(year, month)[1],
        )

        next_date = local.replace(
            year=year,
            month=month,
            day=day,
        )

    else:
        return None

    result = next_date.replace(
        hour=hour,
        minute=minute,
        second=0,
        microsecond=0,
    )

    return result.astimezone(timezone.utc)


def _create_contest_occurrence(db, template, scheduled_at):
    duration = template.end_at - template.start_at

    start_at = scheduled_at
    end_at = start_at + duration

    suffix = start_at.strftime("%Y%m%d-%H%M")
    slug = f"{template.slug[:175]}-{suffix}"[:200]

    opens_at = None
    if template.registration_opens_at:
        opens_at = start_at + (
            template.registration_opens_at - template.start_at
        )

    closes_at = None
    if template.registration_closes_at:
        closes_at = start_at + (
            template.registration_closes_at - template.start_at
        )

    occurrence = Contest(
        title=f"{template.title[:175]} ({start_at:%Y-%m-%d %H:%M})",
        slug=slug,
        description=template.description,
        contest_type=ContestType.RECURRING,
        status=ContestStatus.SCHEDULED,
        start_at=start_at,
        end_at=end_at,
        registration_opens_at=opens_at,
        registration_closes_at=closes_at,
        max_participants=template.max_participants,
        is_public=template.is_public,
        created_by=template.created_by,
    )

    db.add(occurrence)
    db.flush()

    originals = db.scalars(
        select(ContestProblem)
        .where(ContestProblem.contest_id == template.id)
        .order_by(ContestProblem.problem_order)
    ).all()

    for original in originals:
        copied_problem = ContestProblem(
            contest_id=occurrence.id,
            problem_id=original.problem_id,
            problem_order=original.problem_order,
            points=original.points,
            penalty_minutes=original.penalty_minutes,
        )

        db.add(copied_problem)
        db.flush()

        snapshots = db.scalars(
            select(ContestProblemSnapshot).where(
                ContestProblemSnapshot.contest_problem_id == original.id
            )
        ).all()

        for snapshot in snapshots:
            db.add(
                ContestProblemSnapshot(
                    contest_problem_id=copied_problem.id,
                    problem_id=snapshot.problem_id,
                    snapshot_version=snapshot.snapshot_version,
                    source_problem_version=snapshot.source_problem_version,
                    snapshot_data=snapshot.snapshot_data,
                    content_hash=snapshot.content_hash,
                )
            )

    return occurrence


def _process_schedule_config(config_id):
    db = SessionLocal()

    try:
        config = db.scalar(
            select(ContestScheduleConfig)
            .where(ContestScheduleConfig.id == config_id)
            .with_for_update(skip_locked=True)
        )

        if config is None or not config.is_enabled:
            return "skipped"

        template = db.scalar(
            select(Contest)
            .where(Contest.id == config.contest_id)
        )

        if template is None or template.status == ContestStatus.CANCELLED:
            config.is_enabled = False
            db.commit()
            return "disabled"

        if config.next_run_at is None:
            tz = _get_timezone(config)
            hour, minute = _schedule_time(config)

            local_start = template.start_at.astimezone(tz)

            config.next_run_at = local_start.replace(
                hour=hour,
                minute=minute,
                second=0,
                microsecond=0,
            ).astimezone(timezone.utc)

            db.commit()
            return "initialized"

        scheduled_at = config.next_run_at

        if scheduled_at.tzinfo is None:
            scheduled_at = scheduled_at.replace(tzinfo=timezone.utc)

        if scheduled_at > _utc_now():
            return "not_due"

        idempotency_key = scheduled_at.astimezone(
            timezone.utc
        ).isoformat()

        run = db.scalar(
            select(ContestScheduleRun)
            .where(
                ContestScheduleRun.schedule_config_id == config.id,
                ContestScheduleRun.idempotency_key == idempotency_key,
            )
            .with_for_update()
        )

        if run and run.status == ContestScheduleRunStatus.SUCCEEDED:
            config.next_run_at = _advance_schedule(
                scheduled_at,
                config,
            )

            if config.next_run_at is None:
                config.is_enabled = False

            db.commit()
            return "already_completed"

        if run is None:
            run = ContestScheduleRun(
                schedule_config_id=config.id,
                idempotency_key=idempotency_key,
                status=ContestScheduleRunStatus.RUNNING,
                retry_count=0,
                started_at=_utc_now(),
            )
            db.add(run)

        else:
            run.status = ContestScheduleRunStatus.RUNNING
            run.retry_count += 1
            run.started_at = _utc_now()
            run.completed_at = None
            run.error_message = None

        db.flush()

        _create_contest_occurrence(
            db=db,
            template=template,
            scheduled_at=scheduled_at,
        )

        run.status = ContestScheduleRunStatus.SUCCEEDED
        run.completed_at = _utc_now()

        config.last_run_at = scheduled_at
        config.next_run_at = _advance_schedule(
            scheduled_at,
            config,
        )

        if config.next_run_at is None:
            config.is_enabled = False

        db.commit()
        return "created"

    except Exception as exc:
        db.rollback()

        logger.exception(
            "Contest schedule execution failed: %s",
            config_id,
        )

        try:
            config = db.scalar(
                select(ContestScheduleConfig)
                .where(ContestScheduleConfig.id == config_id)
            )

            if config and config.next_run_at:
                scheduled_at = config.next_run_at

                if scheduled_at.tzinfo is None:
                    scheduled_at = scheduled_at.replace(
                        tzinfo=timezone.utc
                    )

                key = scheduled_at.astimezone(
                    timezone.utc
                ).isoformat()

                run = db.scalar(
                    select(ContestScheduleRun).where(
                        ContestScheduleRun.schedule_config_id == config.id,
                        ContestScheduleRun.idempotency_key == key,
                    )
                )

                if run is None:
                    run = ContestScheduleRun(
                        schedule_config_id=config.id,
                        idempotency_key=key,
                        retry_count=1,
                    )
                    db.add(run)
                else:
                    run.retry_count += 1

                run.status = ContestScheduleRunStatus.FAILED
                run.completed_at = _utc_now()
                run.error_message = str(exc)[:4000]

            db.commit()

        except Exception:
            db.rollback()
            logger.exception(
                "Could not record contest schedule failure"
            )

        return "failed"

    finally:
        db.close()


def process_due_contest_schedules():
    db = SessionLocal()
    now = _utc_now()

    try:
        config_ids = db.scalars(
            select(ContestScheduleConfig.id)
            .where(
                ContestScheduleConfig.is_enabled.is_(True),
                or_(
                    ContestScheduleConfig.next_run_at.is_(None),
                    ContestScheduleConfig.next_run_at <= now,
                ),
            )
            .order_by(
                ContestScheduleConfig.next_run_at.asc().nullsfirst()
            )
            .limit(SCHEDULE_BATCH_SIZE)
        ).all()

    finally:
        db.close()

    counts = {
        "created": 0,
        "failed": 0,
        "skipped": 0,
        "initialized": 0,
        "disabled": 0,
        "not_due": 0,
        "already_completed": 0,
    }

    for config_id in config_ids:
        result = _process_schedule_config(config_id)
        counts[result] = counts.get(result, 0) + 1

    return counts


def update_contest_lifecycle():
    db = SessionLocal()
    now = _utc_now()

    try:
        completed_contests = db.scalars(
            select(Contest)
            .where(
                Contest.status.in_(
                    [
                        ContestStatus.SCHEDULED,
                        ContestStatus.ONGOING,
                    ]
                ),
                Contest.end_at <= now,
            )
            .with_for_update(skip_locked=True)
        ).all()

        completed = len(completed_contests)

        for contest in completed_contests:
            contest.status = ContestStatus.COMPLETED

            # Calculate final standings before applying ratings.
            recalculate_contest_standings(
                db=db,
                contest_id=contest.id,
            )

            # Apply Elo ratings to the final standings.
            apply_contest_ratings(
                db=db,
                contest_id=contest.id,
            )

        ongoing_contests = db.scalars(
            select(Contest)
            .where(
                Contest.status == ContestStatus.SCHEDULED,
                Contest.start_at <= now,
                Contest.end_at > now,
            )
            .with_for_update(skip_locked=True)
        ).all()

        started = len(ongoing_contests)

        for contest in ongoing_contests:
            contest.status = ContestStatus.ONGOING

        # Contest completion, standings, ratings and rating history
        # are committed together.
        db.commit()

        return {
            "started": started,
            "completed": completed,
        }

    except Exception:
        db.rollback()
        logger.exception("Contest lifecycle update failed")
        raise

    finally:
        db.close()


@shared_task(
    name="app.workers.tasks.contest_tasks.run_contest_automation"
)
def run_contest_automation():
    schedules = process_due_contest_schedules()
    lifecycle = update_contest_lifecycle()

    return {
        "schedules": schedules,
        "lifecycle": lifecycle,
    }
