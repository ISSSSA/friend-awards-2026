from uuid import uuid4

from sqlalchemy.orm import Session

from .database import now
from .icon_style import nomination_prompt
from .models_event import Nomination
from .models_jobs import IconJob


def enqueue(db: Session, nomination: Nomination) -> None:
    job = IconJob(
        id=uuid4().hex,
        nomination_id=nomination.id,
        prompt=nomination_prompt(nomination.title, nomination.description, nomination.icon_subject),
        not_before=now(db),
        status="queued",
    )
    nomination.icon_job_id = job.id
    nomination.icon_status = "queued"
    nomination.generated_icon_key = None
    db.add(job)
