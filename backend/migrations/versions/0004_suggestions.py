import sqlalchemy as sa
from alembic import op

revision = "0004_suggestions"
down_revision = "0003_jobs"


def upgrade():
    op.create_table(
        "nomination_suggestions",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("season_id", sa.Integer, sa.ForeignKey("seasons.id"), nullable=False),
        sa.Column("user_id", sa.Integer, sa.ForeignKey("users.id"), nullable=False),
        sa.Column("text", sa.String(500), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("season_id", "user_id", "text"),
    )
    op.create_index(
        "ix_nomination_suggestions_season_id_id",
        "nomination_suggestions",
        ["season_id", "id"],
    )


def downgrade():
    op.drop_index("ix_nomination_suggestions_season_id_id", table_name="nomination_suggestions")
    op.drop_table("nomination_suggestions")
