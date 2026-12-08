from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .catalog import catalog
from .models_event import Vote


def results(db: Session, *, final: bool, include_counts: bool) -> list[dict]:
    totals = dict(db.execute(select(Vote.nominee_id, func.count()).group_by(Vote.nominee_id)).all())
    outcome = []
    for nomination in catalog(db, user_id=None):
        nominees = nomination["nominees"]
        highest = max((totals.get(nominee["id"], 0) for nominee in nominees), default=0)
        winners = [
            nominee
            for nominee in nominees
            if final and highest and totals.get(nominee["id"], 0) == highest
        ]
        summary = {k: nomination[k] for k in ("id", "title", "icon_url")} | {"winners": winners}
        if include_counts:
            summary["totals"] = sorted(
                [
                    {"id": n["id"], "title": n["title"], "votes": totals.get(n["id"], 0)}
                    for n in nominees
                ],
                key=lambda item: -item["votes"],
            )
        outcome.append(summary)
    return outcome
