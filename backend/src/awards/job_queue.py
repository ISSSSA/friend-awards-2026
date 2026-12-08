from datetime import timedelta
from uuid import uuid4

from sqlalchemy import and_, or_, select

from .database import SessionFactory, now
from .models_event import Nomination
from .models_jobs import IconJob
from .season import lock_season

MAX_ATTEMPTS = 3


def assign_generated_icon(nomination: Nomination, job: IconJob, key: str) -> None:
    job.status = nomination.icon_status = "ready"
    if nomination.icon_key is None:
        nomination.icon_key = key
    else:
        nomination.generated_icon_key = key


def claim() -> IconJob | None:
    with SessionFactory.begin() as db:
        lock_season(db)
        timestamp = now(db)
        job = db.scalar(
            select(IconJob)
            .where(
                or_(
                    and_(IconJob.status == "queued", IconJob.not_before <= timestamp),
                    and_(IconJob.status == "running", IconJob.lease_until <= timestamp),
                )
            )
            .order_by(IconJob.not_before, IconJob.id)
            .limit(1)
        )
        if job is None:
            return None
        nomination = db.get(Nomination, job.nomination_id)
        if nomination.icon_job_id != job.id:
            job.status = "superseded"
            return None
        if job.attempts >= MAX_ATTEMPTS:
            job.status = nomination.icon_status = "failed"
            return None
        job.status = nomination.icon_status = "running"
        job.lease_until = timestamp + timedelta(minutes=5)
        job.lease_token = uuid4().hex
        job.attempts += 1
        return job


def complete(claimed: IconJob, key: str | None, retry: bool = False) -> bool:
    with SessionFactory.begin() as db:
        lock_season(db)
        job = db.get(IconJob, claimed.id)
        if job is None or job.status != "running" or job.lease_token != claimed.lease_token:
            return False
        nomination = db.get(Nomination, job.nomination_id)
        if nomination.icon_job_id != job.id:
            job.status = "superseded"
            return False
        job.lease_until = job.lease_token = None
        if key:
            assign_generated_icon(nomination, job, key)
            return True
        if retry and job.attempts < MAX_ATTEMPTS:
            job.status = nomination.icon_status = "queued"
            job.not_before = now(db) + timedelta(seconds=5 * 2 ** (job.attempts - 1))
        else:
            job.status = nomination.icon_status = "failed"
        return False
