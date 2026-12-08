import httpx

from .errors import Problem

LIMIT_REASONS = {
    "openrouter_credits": "insufficient OpenRouter credits",
    "openrouter_in_flight_budget": "in-flight budget exhausted",
    "openrouter_key_limit": "OpenRouter key budget exhausted",
}


def describe_failure(error: Exception) -> str:
    if isinstance(error, Problem) and error.detail == "icon_background_invalid":
        return "icon_background_invalid"
    if not isinstance(error, httpx.HTTPStatusError):
        return type(error).__name__
    response = error.response
    status = response.status_code
    try:
        body = response.json().get("error") or {}
        meta = body.get("metadata") or {}
        details = f"{body.get('message', '')} {meta.get('raw', '')}".casefold()
        limit = LIMIT_REASONS.get(str(meta.get("limit_source")))
    except (AttributeError, ValueError):
        return f"OpenRouter HTTP {status}"
    if limit:
        return f"OpenRouter HTTP {status}: {limit}"
    if "3686400" in details or "3,686,400" in details:
        return f"OpenRouter HTTP {status}: image needs at least 3,686,400 pixels"
    if status == 400 and any(
        word in details for word in ("resolution", "image size", "dimensions")
    ):
        return "OpenRouter HTTP 400: image dimensions rejected"
    if status == 400 and any(word in details for word in ("reference", "base64", "data url")):
        return "OpenRouter HTTP 400: image reference rejected"
    return f"OpenRouter HTTP {status}"
