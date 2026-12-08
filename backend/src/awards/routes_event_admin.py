from fastapi import APIRouter
from sqlalchemy import update

from .catalog import catalog
from .database import Database, now
from .errors import Problem
from .identities import Admin
from .models_event import Nomination
from .results import results
from .schemas import SeasonDetails
from .season import (
    RESULTS_AVAILABLE_FROM,
    can_finalize_results,
    editable,
    ensure_can_schedule,
    get_season,
    lock_season,
    phase,
    season_view,
)

router = APIRouter(prefix="/api/admin")


@router.get("/overview")
def overview(user: Admin, db: Database):
    return {
        "season": season_view(db, get_season(db)),
        "nominations": catalog(db, user.id, admin=True),
    }


@router.put("/season")
def change_season(payload: SeasonDetails, _: Admin, db: Database):
    season = editable(db)
    if payload.closes_at < RESULTS_AVAILABLE_FROM:
        raise Problem(422, "close_before_results_date")
    for field, value in payload.model_dump().items():
        setattr(season, field, value)
    db.commit()
    return season_view(db, season)


@router.post("/season/schedule")
def schedule(_: Admin, db: Database):
    season = editable(db)
    ensure_can_schedule(db, season)
    db.execute(
        update(Nomination)
        .where(
            Nomination.season_id == season.id,
            Nomination.icon_key.is_(None),
            Nomination.generated_icon_key.is_not(None),
        )
        .values(icon_key=Nomination.generated_icon_key, generated_icon_key=None)
    )
    season.scheduled = True
    db.commit()
    return season_view(db, season)


@router.get("/results")
def count_results(_: Admin, db: Database):
    season = get_season(db)
    timestamp = now(db)
    if phase(season, timestamp) in {"draft", "scheduled"}:
        raise Problem(409, "results_hidden")
    return results(db, final=can_finalize_results(season, timestamp), include_counts=True)


@router.post("/season/publish")
def publish(_: Admin, db: Database):
    season = lock_season(db)
    timestamp = now(db)
    if not can_finalize_results(season, timestamp):
        raise Problem(409, "voting_in_progress")
    if season.published_at is None:
        season.published_at = timestamp
        db.commit()
    return season_view(db, season)
