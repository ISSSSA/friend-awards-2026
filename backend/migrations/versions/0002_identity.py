import sqlalchemy as sa
from alembic import op

revision = "0002_identity"
down_revision = "0001_event"


def upgrade():
    op.create_table(
        "users",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("issuer", sa.String(100), nullable=False),
        sa.Column("subject", sa.String(160), nullable=False),
        sa.Column("display_name", sa.String(120), nullable=False),
        sa.UniqueConstraint("issuer", "subject"),
    )
    op.create_table(
        "session_tokens",
        sa.Column("token_hash", sa.String(64), primary_key=True),
        sa.Column("user_id", sa.Integer, sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False, index=True),
    )
    op.create_table(
        "login_attempts",
        sa.Column("state_hash", sa.String(64), primary_key=True),
        sa.Column("verifier", sa.String(100), nullable=False),
        sa.Column("destination", sa.String(300), nullable=False),
        sa.Column("invite_hash", sa.String(64)),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False, index=True),
    )
    op.create_table(
        "invitations",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("season_id", sa.Integer, sa.ForeignKey("seasons.id"), nullable=False, index=True),
        sa.Column("token_hash", sa.String(64), nullable=False, unique=True),
        sa.Column("label", sa.String(120), nullable=False),
        sa.Column("user_id", sa.Integer, sa.ForeignKey("users.id")),
        sa.Column("claimed_at", sa.DateTime(timezone=True)),
        sa.Column("revoked", sa.Boolean, nullable=False),
        sa.UniqueConstraint("season_id", "user_id"),
    )
    op.create_table(
        "votes",
        sa.Column("user_id", sa.Integer, sa.ForeignKey("users.id"), primary_key=True),
        sa.Column("nomination_id", sa.Integer, primary_key=True),
        sa.Column("nominee_id", sa.Integer, nullable=False, index=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(
            ["nomination_id", "nominee_id"],
            ["nominees.nomination_id", "nominees.id"],
        ),
    )


def downgrade():
    op.drop_table("votes")
    op.drop_table("invitations")
    op.drop_table("login_attempts")
    op.drop_table("session_tokens")
    op.drop_table("users")
