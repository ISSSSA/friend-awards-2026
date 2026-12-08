from io import BytesIO

import pytest
from PIL import Image, ImageDraw

from awards.errors import Problem
from awards.icon_cutout import extract_icon
from awards.icon_style import REFERENCE, image_request, nomination_prompt


def png(image: Image.Image) -> bytes:
    output = BytesIO()
    image.save(output, format="PNG")
    return output.getvalue()


@pytest.mark.parametrize("file_format,key", [("PNG", "#ff00ff"), ("JPEG", "#c31866")])
def test_removing_key_keeps_aqua_glass_and_cuts_through_handle(file_format, key):
    image = Image.new("RGB", (240, 240), key)
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((40, 35, 200, 200), radius=20, fill="#36dce7")
    draw.ellipse((101, 100, 139, 140), fill=key)
    encoded = BytesIO()
    image.save(encoded, format=file_format)
    with Image.open(BytesIO(extract_icon(encoded.getvalue()))) as result:
        alpha = result.getchannel("A")
        assert result.size == (640, 640)
        assert alpha.getpixel((0, 0)) == 0
        assert alpha.getpixel((320, 320)) == 0
        assert alpha.getpixel((270, 320)) == 255
        assert result.getpixel((270, 320))[1] > 170


def test_native_transparency_and_unkeyed_background():
    with Image.open(BytesIO(extract_icon(REFERENCE.read_bytes()))) as result:
        alpha = result.getchannel("A")
        assert alpha.getextrema() == (0, 255)
        assert alpha.getpixel((0, 0)) == 0
    with pytest.raises(Problem, match="icon_background_invalid"):
        extract_icon(png(Image.new("RGB", (180, 180), "white")))


def test_solid_white_background_keeps_enclosed_white_glass_highlights():
    image = Image.new("RGB", (240, 240), "#f6f7f8")
    draw = ImageDraw.Draw(image)
    draw.ellipse((35, 35, 205, 205), fill="#36dce7")
    draw.ellipse((105, 105, 135, 135), fill="#f6f7f8")
    with Image.open(BytesIO(extract_icon(png(image)))) as result:
        alpha = result.getchannel("A")
        assert alpha.getpixel((0, 0)) == 0
        assert alpha.getpixel((320, 320)) == 255
        assert result.getpixel((320, 320))[0] > 230


def test_mixed_background_still_requires_a_new_image():
    image = Image.new("RGB", (240, 240), "white")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, 60, 239), fill="navy")
    draw.ellipse((85, 65, 160, 170), fill="#36dce7")
    with pytest.raises(Problem, match="icon_background_invalid"):
        extract_icon(png(image))


def test_trophy_subject_and_text_only_model():
    automatic = nomination_prompt("АЛКАШ ГОДА", "", "")
    explicit = nomination_prompt("Алкаш года", "", "a glass pretzel")
    assert "amber beer" in automatic
    assert "a glass pretzel" in explicit
    assert "amber beer" not in explicit
    payload = image_request("recraft/recraft-v4.1-flash-v2", explicit)
    assert payload["prompt"] == explicit
    assert "input_references" not in payload
