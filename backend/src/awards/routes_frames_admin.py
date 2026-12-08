from fastapi import APIRouter, Response
from sqlalchemy import update

from .database import Database
from .errors import Problem
from .frame_schema import FrameSettings
from .identities import Admin
from .models_event import Nomination
from .season import SEASON_ID

router = APIRouter(prefix="/api/admin/nominations")


@router.put("/{nomination_id}/frame", status_code=204)
def edit_frame(nomination_id: int, payload: FrameSettings, _: Admin, db: Database):
    result = db.execute(
        update(Nomination)
        .where(Nomination.id == nomination_id, Nomination.season_id == SEASON_ID)
        .values(frame_style=payload.style, frame_motion=payload.follows_cursor)
    )
    if result.rowcount == 0:
        raise Problem(404, "nomination_missing")
    db.commit()
    return Response(status_code=204)
