FROM python:3.12-slim

COPY --from=ghcr.io/astral-sh/uv:0.12.23 /uv /usr/local/bin/uv

ENV PATH="/app/.venv/bin:$PATH" \
    PYTHONUNBUFFERED=1 \
    UV_PYTHON_DOWNLOADS=never

WORKDIR /app
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY backend/src ./src
COPY backend/migrations ./migrations
COPY backend/alembic.ini ./
RUN uv sync --frozen --no-dev --no-editable \
    && groupadd --gid 10001 awards \
    && useradd --uid 10001 --gid 10001 --no-create-home awards \
    && install -d -o 10001 -g 10001 /data/media

USER 10001:10001
CMD ["sh", "-ec", "alembic upgrade head && exec uvicorn awards.main:app --host 0.0.0.0 --port 8096 --no-access-log"]
