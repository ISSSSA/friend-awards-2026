import sqlalchemy as sa
from alembic import op

revision = "0001_event"
down_revision = None


def upgrade():
    op.create_table(
        "seasons",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("title", sa.String(120), nullable=False),
        sa.Column("opens_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("closes_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("timezone", sa.String(80), nullable=False),
        sa.Column("scheduled", sa.Boolean, nullable=False),
        sa.Column("published_at", sa.DateTime(timezone=True)),
    )
    op.create_table(
        "nominations",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("season_id", sa.Integer, sa.ForeignKey("seasons.id"), nullable=False, index=True),
        sa.Column("title", sa.String(100), nullable=False),
        sa.Column("description", sa.Text, nullable=False),
        sa.Column("icon_subject", sa.String(200), nullable=False),
        sa.Column("position", sa.Integer, nullable=False),
        sa.Column("icon_key", sa.String(80), index=True),
        sa.Column("generated_icon_key", sa.String(80), index=True),
        sa.Column("icon_status", sa.String(20), nullable=False),
        sa.Column("icon_job_id", sa.String(32)),
    )
    op.create_table(
        "nominees",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column(
            "nomination_id", sa.Integer, sa.ForeignKey("nominations.id"), nullable=False, index=True
        ),
        sa.Column("title", sa.String(100), nullable=False),
        sa.Column("description", sa.Text, nullable=False),
        sa.Column("position", sa.Integer, nullable=False),
        sa.Column("kind", sa.String(8), nullable=False),
        sa.Column("media_key", sa.String(80), index=True, nullable=False),
        sa.Column("poster_key", sa.String(80), index=True),
        sa.UniqueConstraint("nomination_id", "id"),
    )


def downgrade():
    op.drop_table("nominees")
    op.drop_table("nominations")
    op.drop_table("seasons")
