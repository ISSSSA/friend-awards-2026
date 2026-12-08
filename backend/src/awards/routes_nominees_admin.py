from typing import Annotated

from fastapi import APIRouter, Form, Response, UploadFile

from .catalog import get_nomination, get_nominee, nominee_view
from .database import Database
from .errors import Problem
from .identities import Admin
from .models_event import Nominee
from .season import editable, get_season
from .uploads import PreparedMedia, prepare

router = APIRouter(prefix="/api/admin")
Title = Annotated[str, Form(min_length=1, max_length=100)]
Description = Annotated[str, Form(max_length=1000)]
Position = Annotated[int, Form(ge=0, le=999)]


def check_form(db: Database, title: str) -> str:
    if get_season(db).scheduled:
        raise Problem(409, "event_locked")
    title = title.strip()
    if not title:
        raise Problem(422, "title_required")
    db.rollback()
    return title


def set_media(nominee: Nominee, media: PreparedMedia) -> None:
    values = media.store()
    for name, value in values.items():
        setattr(nominee, name, value)


@router.post("/nominations/{nomination_id}/nominees", status_code=201)
def add_nominee(
    nomination_id: int,
    _: Admin,
    db: Database,
    title: Title,
    file: UploadFile,
    description: Description = "",
    position: Position = 0,
):
    title = check_form(db, title)
    prepared = prepare(file)
    editable(db)
    get_nomination(db, nomination_id)
    nominee = Nominee(
        nomination_id=nomination_id, title=title, description=description.strip(), position=position
    )
    set_media(nominee, prepared)
    db.add(nominee)
    db.commit()
    return nominee_view(nominee)


@router.put("/nominees/{nominee_id}")
def edit_nominee(
    nominee_id: int,
    _: Admin,
    db: Database,
    title: Title,
    description: Description = "",
    position: Position = 0,
    file: UploadFile | None = None,
):
    title = check_form(db, title)
    prepared = prepare(file) if file else None
    editable(db)
    nominee = get_nominee(db, nominee_id)
    nominee.title, nominee.description, nominee.position = title, description.strip(), position
    if prepared:
        set_media(nominee, prepared)
    db.commit()
    return nominee_view(nominee)


@router.delete("/nominees/{nominee_id}", status_code=204)
def delete_nominee(nominee_id: int, _: Admin, db: Database):
    editable(db)
    db.delete(get_nominee(db, nominee_id))
    db.commit()
    return Response(status_code=204)
