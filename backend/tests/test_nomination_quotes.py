import httpx
import pytest
from pydantic import SecretStr

from awards import openrouter_quotes
from awards.database import SessionFactory
from awards.models_event import Season
from awards.philosopher_styles import PHILOSOPHER_STYLES
from awards.settings import settings

QUOTE_URL = "/api/admin/nominations/quote"
TITLE = {"title": "  Мем года  "}


@pytest.mark.parametrize("author", ["Марк Аврелий", "Сократ", "Фридрих Ницше"])
def test_admin_can_get_and_edit_a_quote(organizer, monkeypatch, author):
    monkeypatch.setattr(settings, "openrouter_api_key", SecretStr("test-key"))
    philosopher = next(style for style in PHILOSOPHER_STYLES if style.name == author)
    monkeypatch.setattr(openrouter_quotes, "choice", lambda _: philosopher)

    def completion(url, **kwargs):
        body = kwargs["json"]
        assert url == "https://openrouter.ai/api/v1/chat/completions"
        assert body["model"] == "nvidia/nemotron-3-ultra-550b-a55b:free"
        assert body["provider"]["max_price"] == {"prompt": 0, "completion": 0, "request": 0}
        assert author in body["messages"][0]["content"]
        assert philosopher.direction in body["messages"][0]["content"]
        assert body["messages"][-1] == {"role": "user", "content": "Мем года"}
        return httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json={"choices": [{"message": {"content": "«Эпохи проходят, а мемы остаются»"}}]},
        )

    monkeypatch.setattr(openrouter_quotes.httpx, "post", completion)
    response = organizer.post(QUOTE_URL, json=TITLE)
    assert response.status_code == 200
    description = response.json()["description"]
    assert description == f"«Эпохи проходят, а мемы остаются» — {author} (пародия)"
    assert organizer.get("/api/admin/overview").json()["nominations"] == []
    edited = description.replace("Эпохи", "Годы")
    saved = organizer.post(
        "/api/admin/nominations", json={"title": "Мем года", "description": edited}
    )
    assert saved.status_code == 201
    assert saved.json()["description"] == edited


def test_only_draft_organizer_can_request_a_quote(organizer, participant, visitor):
    assert visitor.post(QUOTE_URL, json=TITLE).status_code == 401
    assert participant.post(QUOTE_URL, json=TITLE).status_code == 403
    assert organizer.post(QUOTE_URL, json={"title": "  "}).status_code == 422
    with SessionFactory.begin() as db:
        db.get(Season, 1).scheduled = True
    response = organizer.post(QUOTE_URL, json=TITLE)
    assert response.status_code == 409
    assert response.json() == {"detail": "event_locked"}


@pytest.mark.parametrize(
    ("status", "body", "expected_status", "detail"),
    [
        (429, {}, 429, "quote_rate_limited"),
        (502, {}, 502, "quote_unavailable"),
        (200, {"choices": []}, 502, "quote_unavailable"),
        (
            200,
            {"choices": [{"finish_reason": "length", "message": {"content": "Обрывок"}}]},
            502,
            "quote_unavailable",
        ),
    ],
)
def test_openrouter_failure_keeps_nomination_creation_available(
    organizer, monkeypatch, status, body, expected_status, detail
):
    monkeypatch.setattr(settings, "openrouter_api_key", SecretStr("test-key"))
    monkeypatch.setattr(
        openrouter_quotes.httpx,
        "post",
        lambda url, **_: httpx.Response(status, request=httpx.Request("POST", url), json=body),
    )
    response = organizer.post(QUOTE_URL, json=TITLE)
    assert response.status_code == expected_status
    assert response.json() == {"detail": detail}
    assert organizer.post("/api/admin/nominations", json=TITLE).status_code == 201


def test_missing_openrouter_key(organizer):
    response = organizer.post(QUOTE_URL, json=TITLE)
    assert response.status_code == 503
    assert response.json() == {"detail": "quote_not_configured"}
