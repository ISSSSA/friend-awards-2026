import sqlalchemy as sa
from alembic import op

revision = "0006_bonus_music"
down_revision = "0005_nomination_frames"


def upgrade():
    op.add_column("seasons", sa.Column("bonus_track_key", sa.String(80), nullable=True))
    op.add_column("seasons", sa.Column("bonus_track_title", sa.String(100), nullable=True))


def downgrade():
    op.drop_column("seasons", "bonus_track_title")
    op.drop_column("seasons", "bonus_track_key")
