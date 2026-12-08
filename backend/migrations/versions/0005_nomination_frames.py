import sqlalchemy as sa
from alembic import op

revision = "0005_nomination_frames"
down_revision = "0004_suggestions"


def upgrade():
    op.add_column(
        "nominations", sa.Column("frame_style", sa.String(12), nullable=False, server_default="aqua")
    )
    op.add_column(
        "nominations", sa.Column("frame_motion", sa.Boolean, nullable=False, server_default=sa.true())
    )


def downgrade():
    op.drop_column("nominations", "frame_motion")
    op.drop_column("nominations", "frame_style")
