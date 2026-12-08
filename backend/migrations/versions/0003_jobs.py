from datetime import UTC, datetime, timedelta

import sqlalchemy as sa
from alembic import op

revision = "0003_jobs"
down_revision = "0002_identity"


def upgrade():
    op.create_table(
        "icon_jobs",
        sa.Column("id", sa.String(32), primary_key=True),
        sa.Column(
            "nomination_id", sa.Integer, sa.ForeignKey("nominations.id"), nullable=False, index=True
        ),
        sa.Column("prompt", sa.Text, nullable=False),
        sa.Column("status", sa.String(20), nullable=False, index=True),
        sa.Column("not_before", sa.DateTime(timezone=True), nullable=False),
        sa.Column("lease_until", sa.DateTime(timezone=True)),
        sa.Column("lease_token", sa.String(32)),
        sa.Column("attempts", sa.Integer, nullable=False),
    )
    timestamp = datetime.now(UTC)
    seasons = sa.table(
        "seasons",
        sa.column("id", sa.Integer()),
        sa.column("title", sa.String()),
        sa.column("opens_at", sa.DateTime(timezone=True)),
        sa.column("closes_at", sa.DateTime(timezone=True)),
        sa.column("timezone", sa.String()),
        sa.column("scheduled", sa.Boolean()),
    )
    op.bulk_insert(
        seasons,
        [
            {
                "id": 1,
                "title": "Культ ежа еблана Awards",
                "opens_at": timestamp + timedelta(days=1),
                "closes_at": timestamp + timedelta(days=8),
                "timezone": "Europe/Moscow",
                "scheduled": False,
            }
        ],
    )


def downgrade():
    op.drop_table("icon_jobs")
