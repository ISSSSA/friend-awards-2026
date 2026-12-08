import logging

from botocore.exceptions import BotoCoreError, ClientError
from sqlalchemy import select
from sqlalchemy.orm import Session

from .models_event import BonusTrack
from .music_schemas import BonusTrackView
from .season import get_season, lock_season
from .storage import storage

logger = logging.getLogger(__name__)


def track_view(track: BonusTrack) -> BonusTrackView:
    return BonusTrackView(title=track.title, version=track.key.removesuffix(".mp3"))


def list_tracks(db: Session) -> list[BonusTrackView]:
    tracks = select(BonusTrack).filter_by(season_id=get_season(db).id).order_by(BonusTrack.id)
    return [track_view(track) for track in db.scalars(tracks)]


def find_track(db: Session, season_id: int, version: str | None) -> BonusTrack | None:
    tracks = select(BonusTrack).filter_by(season_id=season_id)
    if version is not None:
        return db.scalar(tracks.filter_by(key=f"{version}.mp3"))
    return db.scalar(tracks.order_by(BonusTrack.id.desc()).limit(1))


def remove_file(key: str | None) -> None:
    if key is None:
        return
    try:
        storage.delete(key)
    except (OSError, BotoCoreError, ClientError):
        logger.warning("Could not remove a retired bonus track", exc_info=True)


def save_track(db: Session, key: str, title: str, *, replace: bool = False) -> BonusTrackView:
    previous_key = None
    try:
        season = lock_season(db)
        if replace and (previous := find_track(db, season.id, None)):
            previous_key = previous.key
            db.delete(previous)
        track = BonusTrack(season_id=season.id, key=key, title=title)
        db.add(track)
        db.commit()
    except Exception:
        remove_file(key)
        raise
    remove_file(previous_key)
    return track_view(track)


def remove_track(db: Session, version: str | None = None) -> None:
    track = find_track(db, lock_season(db).id, version)
    if track is None:
        return
    key = track.key
    db.delete(track)
    db.commit()
    remove_file(key)
