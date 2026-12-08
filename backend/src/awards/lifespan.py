from asyncio import to_thread
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from threading import Event, Thread

from fastapi import FastAPI

from .settings import settings
from .worker import run


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    if not settings.run_icon_worker:
        yield
        return

    stop = Event()
    worker = Thread(target=run, args=(stop,), name="awards-icon-worker", daemon=True)
    worker.start()
    try:
        yield
    finally:
        stop.set()
        await to_thread(worker.join)
