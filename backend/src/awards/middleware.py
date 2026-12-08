from fastapi import Request
from fastapi.responses import JSONResponse

from .settings import settings


async def api_safety(request: Request, call_next):
    if not request.url.path.startswith("/api/"):
        return await call_next(request)
    if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
        if request.headers.get("origin") != settings.site_url:
            return respond(403, "invalid_origin")
    if request.headers.get("content-type", "").startswith("multipart/form-data"):
        length = request.headers.get("content-length", "")
        if not length.isascii() or not length.isdecimal() or len(length) > 12:
            return respond(411, "length_required")
        if int(length) > settings.upload_limit + 65536:
            return respond(413, "file_too_large")
    response = await call_next(request)
    response.headers.setdefault("Cache-Control", "private, no-store")
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


def respond(status: int, code: str) -> JSONResponse:
    return JSONResponse({"detail": code}, status_code=status)
