import sqlalchemy as sa
from alembic import op

revision = "0007_bonus_playlist"
down_revision = "0006_bonus_music"


def upgrade():
    op.create_table(
        "bonus_tracks",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("season_id", sa.Integer(), sa.ForeignKey("seasons.id"), nullable=False),
        sa.Column("key", sa.String(80), unique=True, nullable=False),
        sa.Column("title", sa.String(100), nullable=False),
    )
    op.create_index("ix_bonus_tracks_season_id", "bonus_tracks", ["season_id"])
    op.execute(
        """
        INSERT INTO bonus_tracks (season_id, key, title)
        SELECT id, bonus_track_key, bonus_track_title FROM seasons
        WHERE bonus_track_key IS NOT NULL AND bonus_track_title IS NOT NULL
        """
    )
    op.drop_column("seasons", "bonus_track_title")
    op.drop_column("seasons", "bonus_track_key")


def downgrade():
    op.create_index("ix_bonus_tracks_one_per_season", "bonus_tracks", ["season_id"], unique=True)
    op.add_column("seasons", sa.Column("bonus_track_key", sa.String(80), nullable=True))
    op.add_column("seasons", sa.Column("bonus_track_title", sa.String(100), nullable=True))
    op.execute(
        """
        UPDATE seasons SET
            bonus_track_key = (
                SELECT key FROM bonus_tracks WHERE season_id = seasons.id
            ),
            bonus_track_title = (
                SELECT title FROM bonus_tracks WHERE season_id = seasons.id
            )
        """
    )
    op.drop_table("bonus_tracks")
