import base64

import httpx

from .errors import GenerationUnavailable
from .icon_cutout import extract_icon
from .icon_style import image_request
from .settings import settings


def make_icon(prompt: str) -> bytes:
    api_key = settings.openrouter_api_key.get_secret_value()
    if not api_key:
        raise GenerationUnavailable()
    response = httpx.post(
        "https://openrouter.ai/api/v1/images",
        headers={"Authorization": f"Bearer {api_key}"},
        json=image_request(settings.openrouter_image_model, prompt),
        timeout=120,
    )
    response.raise_for_status()
    response_image = response.json()["data"][0]["b64_json"]
    if len(response_image) > 24 * 1024 * 1024:
        raise ValueError("Invalid generated asset")
    return extract_icon(base64.b64decode(response_image, validate=True))


def retryable(error: Exception) -> bool:
    if isinstance(error, httpx.HTTPStatusError):
        return error.response.status_code == 429 or error.response.status_code >= 500
    return isinstance(error, (httpx.ConnectError, httpx.ConnectTimeout))
