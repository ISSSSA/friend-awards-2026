import base64
from functools import cache
from pathlib import Path

ASSET_PATH = Path(__file__).with_name("assets")
REFERENCE = ASSET_PATH / "frutiger-aero-reference.png"
SEEDREAM = "bytedance-seed/seedream-4.5"
BEER_TROPHY = (
    "A slightly tilted clear beer stein with a turquoise loop handle, "
    "fizzy amber beer and a big sculpted crest of ivory foam"
)


@cache
def icon_template() -> str:
    return (ASSET_PATH / "icon-prompt.txt").read_text(encoding="utf-8").strip()


def nomination_prompt(title: str, description: str, subject: str) -> str:
    if not subject:
        subject = (
            BEER_TROPHY
            if title.strip().casefold() == "алкаш года"
            else f"One iconic object that represents «{title}». Context: {description}"
        )
    return icon_template().format(subject=subject)


@cache
def reference_url() -> str:
    return "data:image/png;base64," + base64.b64encode(REFERENCE.read_bytes()).decode("ascii")


def image_request(model: str, prompt: str) -> dict:
    if "#FF00FF" not in prompt:
        prompt += (
            "\nUse a solid #FF00FF chroma-key background, including all holes. No ground or shadow."
        )
    payload = {
        "model": model,
        "prompt": prompt,
        "aspect_ratio": "1:1",
        "n": 1,
        "response_format": "b64_json",
    }
    if model == SEEDREAM:
        payload["resolution"] = "2K"
        payload["input_references"] = [{"type": "image_url", "image_url": {"url": reference_url()}}]
        payload["prompt"] = (
            "Use the supplied example only as a reference for the finish, pedestal, lighting and "
            "viewing angle. Use the specified trophy subject for the new silhouette.\n\n" + prompt
        )
    return payload
