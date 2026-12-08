from fastapi import APIRouter, Response
from sqlalchemy import select

from .crypto import digest, token
from .database import Database, as_utc
from .errors import Problem
from .identities import Admin
from .models_auth import Invitation
from .schemas import InviteDetails
from .season import SEASON_ID, lock_season
from .settings import settings

router = APIRouter(prefix="/api/admin/invitations")


def invite_view(invitation: Invitation) -> dict:
    return {
        "id": invitation.id,
        "label": invitation.label,
        "revoked": invitation.revoked,
        "claimed_at": as_utc(invitation.claimed_at) if invitation.claimed_at else None,
    }


@router.get("")
def list_invites(_: Admin, db: Database):
    rows = db.scalars(
        select(Invitation).where(Invitation.season_id == SEASON_ID).order_by(Invitation.id.desc())
    ).all()
    return [invite_view(invitation) for invitation in rows]


@router.post("", status_code=201)
def add_invite(payload: InviteDetails, _: Admin, db: Database):
    lock_season(db)
    raw = token()
    invitation = Invitation(season_id=SEASON_ID, label=payload.label, token_hash=digest(raw))
    db.add(invitation)
    db.commit()
    return invite_view(invitation) | {"url": f"{settings.site_url}/login?invite={raw}"}


@router.delete("/{invitation_id}", status_code=204)
def revoke(invitation_id: int, _: Admin, db: Database):
    lock_season(db)
    invitation = db.get(Invitation, invitation_id)
    if invitation is None or invitation.season_id != SEASON_ID:
        raise Problem(404, "not_found")
    invitation.revoked = True
    db.commit()
    return Response(status_code=204)
