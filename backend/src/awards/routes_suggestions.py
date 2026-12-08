from typing import Annotated

from fastapi import APIRouter, Query, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from .database import Database, as_utc, now
from .identities import Admin, Authenticated
from .models_auth import User
from .models_suggestions import NominationSuggestion
from .season import SEASON_ID, get_season
from .suggestion_schemas import SuggestionInput, SuggestionsPage, SuggestionView

router = APIRouter(prefix="/api")
PAGE_SIZE = 30


@router.post("/nomination-suggestions", status_code=204)
def suggest_nomination(payload: SuggestionInput, user: Authenticated, db: Database):
    season_id, user_id = get_season(db).id, user.id
    suggestion = NominationSuggestion(
        season_id=season_id,
        user_id=user_id,
        text=payload.text,
        created_at=now(db),
    )
    db.add(suggestion)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        existing = db.scalar(
            select(NominationSuggestion.id).where(
                NominationSuggestion.season_id == season_id,
                NominationSuggestion.user_id == user_id,
                NominationSuggestion.text == payload.text,
            )
        )
        if existing is None:
            raise
    return Response(status_code=204)


@router.get("/admin/nomination-suggestions")
def list_suggestions(
    _: Admin,
    db: Database,
    before: Annotated[int | None, Query(gt=0, le=2_147_483_647)] = None,
) -> SuggestionsPage:
    query = (
        select(NominationSuggestion, User.display_name)
        .join(User)
        .where(NominationSuggestion.season_id == SEASON_ID)
        .order_by(NominationSuggestion.id.desc())
        .limit(PAGE_SIZE + 1)
    )
    if before is not None:
        query = query.where(NominationSuggestion.id < before)
    rows = db.execute(query).all()
    items = [
        SuggestionView(
            id=suggestion.id,
            text=suggestion.text,
            author=author,
            created_at=as_utc(suggestion.created_at),
        )
        for suggestion, author in rows[:PAGE_SIZE]
    ]
    return SuggestionsPage(
        items=items,
        next_before=items[-1].id if len(rows) > PAGE_SIZE else None,
    )
