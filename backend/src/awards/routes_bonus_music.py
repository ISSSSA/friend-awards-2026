from typing import Annotated

from fastapi import APIRouter, Form, Response, UploadFile

from .audio import encode_audio
from .bonus_music import replace_track, track_view
from .database import Database
from .errors import Problem
from .identities import Admin
from .music_schemas import BonusTrackView
from .season import get_season
from .storage import storage
from .uploads import upload_bytes

router = APIRouter(prefix="/api")
Title = Annotated[str, Form(min_length=1, max_length=100)]


@router.get("/admin/music")
def read_track(_: Admin, db: Database) -> BonusTrackView | None:
    return track_view(get_season(db))


@router.put("/admin/music")
def upload_track(_: Admin, db: Database, title: Title, file: UploadFile) -> BonusTrackView | None:
    title = title.strip()
    if not title:
        raise Problem(422, "title_required")
    key = storage.save(encode_audio(upload_bytes(file)), "mp3")
    return replace_track(db, key, title)


@router.delete("/admin/music", status_code=204)
def delete_track(_: Admin, db: Database):
    replace_track(db, None, None)
    return Response(status_code=204)


@router.get("/music/bonus")
def play_track(db: Database, v: str | None = None):
    season = get_season(db)
    key = season.bonus_track_key
    if key is None or (v is not None and key != f"{v}.mp3"):
        raise Problem(404, "not_found")
    return storage.serve(key)
