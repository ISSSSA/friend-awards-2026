import logging
from threading import Event

from .icon_errors import describe_failure
from .job_queue import claim, complete
from .openrouter import make_icon, retryable
from .storage import storage

logger = logging.getLogger("awards.worker")


def process() -> bool:
    job = claim()
    if job is None:
        return False
    try:
        key = storage.save(make_icon(job.prompt), "webp")
    except Exception as error:
        logger.warning("Icon job %s: %s", job.id, describe_failure(error))
        complete(job, None, retry=retryable(error))
        return True
    if not complete(job, key):
        storage.delete(key)
    return True


def run(stop_event: Event | None = None) -> None:
    logging.basicConfig(level=logging.INFO)
    stop = stop_event if stop_event is not None else Event()
    logger.info("Icon worker started")
    while not stop.is_set():
        try:
            if not process():
                stop.wait(2)
        except Exception as error:
            logger.warning("Worker iteration: %s", type(error).__name__)
            stop.wait(4)


if __name__ == "__main__":
    run()
