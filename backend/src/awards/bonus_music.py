import logging

from botocore.exceptions import BotoCoreError, ClientError
from sqlalchemy.orm import Session

from .models_event import Season
from .music_schemas import BonusTrackView
from .season import lock_season
from .storage import storage

logger = logging.getLogger(__name__)


def track_view(season: Season) -> BonusTrackView | None:
    if season.bonus_track_key is None or season.bonus_track_title is None:
        return None
    return BonusTrackView(
        title=season.bonus_track_title,
        version=season.bonus_track_key.split(".", 1)[0],
    )


def remove_file(key: str | None) -> None:
    if key is None:
        return
    try:
        storage.delete(key)
    except (OSError, BotoCoreError, ClientError):
        logger.warning("Could not remove a retired bonus track", exc_info=True)


def replace_track(db: Session, key: str | None, title: str | None) -> BonusTrackView | None:
    try:
        season = lock_season(db)
        previous_key = season.bonus_track_key
        season.bonus_track_key = key
        season.bonus_track_title = title
        db.commit()
    except Exception:
        remove_file(key)
        raise
    remove_file(previous_key)
    return track_view(season)
