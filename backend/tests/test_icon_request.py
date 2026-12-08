import base64

import httpx
import pytest
from pydantic import SecretStr

from awards import openrouter
from awards.icon_errors import describe_failure
from awards.icon_style import SEEDREAM, nomination_prompt
from awards.settings import PROJECT, settings


def test_images_api_contract(monkeypatch):
    monkeypatch.setattr(settings, "openrouter_api_key", SecretStr("test-key"))
    monkeypatch.setattr(settings, "openrouter_image_model", SEEDREAM)
    prompt = nomination_prompt("Алкаш года", "", "")
    sample = (PROJECT / "frontend" / "src" / "assets" / "hedgehog-orb.webp").read_bytes()
    encoded = base64.b64encode(sample).decode()

    def post(url, **options):
        assert url == "https://openrouter.ai/api/v1/images"
        assert options["json"]["response_format"] == "b64_json"
        assert options["json"]["resolution"] == "2K"
        assert options["json"]["prompt"].endswith(prompt)
        reference = options["json"]["input_references"][0]["image_url"]["url"]
        assert reference.startswith("data:image/png;base64,")
        assert base64.b64decode(reference.split(",", 1)[1]).startswith(b"\x89PNG")
        assert options["headers"]["Authorization"] == "Bearer test-key"
        return httpx.Response(
            200, json={"data": [{"b64_json": encoded}]}, request=httpx.Request("POST", url)
        )

    monkeypatch.setattr(openrouter.httpx, "post", post)
    assert openrouter.make_icon(prompt)[:4] == b"RIFF"


def test_provider_diagnostic_only_emits_recognized_fragment():
    request = httpx.Request("POST", "https://openrouter.ai/api/v1/images")
    response = httpx.Response(
        400,
        json={"error": {"metadata": {"raw": "minimum 3686400 pixels; private input"}}},
        request=request,
    )
    with pytest.raises(httpx.HTTPStatusError) as error:
        response.raise_for_status()
    assert (
        describe_failure(error.value)
        == "OpenRouter HTTP 400: image needs at least 3,686,400 pixels"
    )
