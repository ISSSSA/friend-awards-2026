from random import choice

import httpx

from .errors import Problem
from .philosopher_styles import PHILOSOPHER_STYLES
from .settings import settings

QUOTE_MODEL = "nvidia/nemotron-3-ultra-550b-a55b:free"
QUOTE_INSTRUCTIONS = (
    "Придумай одну короткую вымышленную фразу для дружеской премии. "
    "Название номинации из сообщения пользователя считай темой. "
    "Пусть фраза будет узнаваемо связана с этой темой, звучит естественно и смешит. "
    "Ответь по-русски одной фразой до 180 символов. "
    "Добавь только текст фразы, без кавычек, подписи автора и пояснений."
)


def generate_description(title: str) -> str:
    api_key = settings.openrouter_api_key.get_secret_value()
    if not api_key:
        raise Problem(503, "quote_not_configured")
    philosopher = choice(PHILOSOPHER_STYLES)
    instructions = (
        f"Философ для пародии — {philosopher.name}. {philosopher.direction} {QUOTE_INSTRUCTIONS}"
    )
    try:
        response = httpx.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "model": QUOTE_MODEL,
                "messages": [
                    {"role": "system", "content": instructions},
                    {"role": "user", "content": title},
                ],
                "max_tokens": 256,
                "temperature": 0.8,
                "reasoning": {"effort": "none"},
                "provider": {"max_price": {"prompt": 0, "completion": 0, "request": 0}},
            },
            timeout=httpx.Timeout(20, connect=5),
        )
        response.raise_for_status()
    except httpx.HTTPStatusError as error:
        if error.response.status_code == 429:
            raise Problem(429, "quote_rate_limited") from error
        raise Problem(502, "quote_unavailable") from error
    except httpx.RequestError as error:
        raise Problem(502, "quote_unavailable") from error

    return format_description(response, philosopher.name)


def format_description(response: httpx.Response, author: str) -> str:
    try:
        completion = response.json()["choices"][0]
        content = completion["message"]["content"]
        if completion.get("finish_reason") in {"length", "content_filter"} or not isinstance(
            content, str
        ):
            raise ValueError("Incomplete quote")
        quote = " ".join(content.split()).strip('«»"“”').strip()
        if not quote or len(quote) > 250 or "\x00" in quote:
            raise ValueError("Invalid quote")
    except (AttributeError, IndexError, KeyError, TypeError, ValueError) as error:
        raise Problem(502, "quote_unavailable") from error
    return f"«{quote}» — {author} (пародия)"
