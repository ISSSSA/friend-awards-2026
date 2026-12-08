from typing import Literal

from fastapi import UploadFile
from pydantic import BaseModel

from .errors import Problem
from .images import webp
from .settings import settings
from .storage import storage
from .video import encode_video, video_format


class PreparedMedia(BaseModel):
    kind: Literal["image", "video"]
    data: bytes
    poster: bytes | None = None

    def store(self) -> dict:
        media_key = storage.save(self.data, "mp4" if self.kind == "video" else "webp")
        try:
            poster_key = storage.save(self.poster, "webp") if self.poster else None
        except Exception:
            storage.delete(media_key)
            raise
        return {"kind": self.kind, "media_key": media_key, "poster_key": poster_key}


def upload_bytes(file: UploadFile) -> bytes:
    with file.file as source:
        payload = source.read(settings.upload_limit + 1)
    if not payload:
        raise Problem(422, "media_required")
    if len(payload) > settings.upload_limit:
        raise Problem(413, "file_too_large")
    return payload


def prepare(media: UploadFile) -> PreparedMedia:
    content = upload_bytes(media)
    if video_format(content) or (media.content_type or "").startswith("video/"):
        video, poster = encode_video(content)
        return PreparedMedia(kind="video", data=video, poster=webp(poster))
    return PreparedMedia(kind="image", data=webp(content))
