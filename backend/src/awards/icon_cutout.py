from statistics import median

from PIL import Image, ImageChops, ImageDraw, ImageOps

from .errors import Problem
from .images import encode_webp, load_image

CANVAS_SIZE = 640
TROPHY_SIZE = 536


def corners(channel: Image.Image) -> list[int]:
    x = max(0, channel.width // 30)
    y = max(0, channel.height // 30)
    return [
        channel.getpixel((column, row))
        for column in (x, channel.width - x - 1)
        for row in (y, channel.height - y - 1)
    ]


def key_mask(image: Image.Image) -> Image.Image:
    red, green, blue, _ = image.split()
    magenta = ImageChops.subtract(ImageChops.darker(red, blue), green)
    background = median(corners(magenta))
    if background < 45 or min(corners(magenta)) < background * 0.62:
        return uniform_background_mask(image.convert("RGB"))
    hue, saturation, _ = image.convert("HSV").split()
    key_hue = median(corners(hue))
    key_saturation = median(corners(saturation))
    hue_match = hue.point(
        lambda value: weight(20 - min(abs(value - key_hue), 256 - abs(value - key_hue)), 0, 10)
    )
    saturation_match = saturation.point(
        lambda value: weight(value, key_saturation * 0.25, key_saturation * 0.55)
    )
    return ImageChops.invert(ImageChops.multiply(hue_match, saturation_match))


def uniform_background_mask(image: Image.Image) -> Image.Image:
    background = tuple(round(median(corners(channel))) for channel in image.split())
    difference = ImageChops.difference(image, Image.new("RGB", image.size, background))
    red, green, blue = difference.split()
    distance = ImageChops.lighter(ImageChops.lighter(red, green), blue)
    width, height = image.size
    edges = (
        (0, 0, width, 1),
        (0, height - 1, width, height),
        (0, 0, 1, height),
        (width - 1, 0, width, height),
    )
    tolerance = 24
    if any(distance.crop(edge).getextrema()[1] > tolerance for edge in edges):
        raise Problem(422, "icon_background_invalid")

    matching = distance.point(lambda value: 255 if value <= tolerance else 0)
    connected = ImageOps.expand(matching, border=1, fill=255)
    ImageDraw.floodfill(connected, (0, 0), 128)
    return connected.crop((1, 1, width + 1, height + 1)).point(
        lambda value: 0 if value == 128 else 255
    )


def weight(value: float, start: float, end: float) -> int:
    return round(255 * max(0, min(1, (value - start) / (end - start))))


def extract_icon(data: bytes) -> bytes:
    image = load_image(data, 1280).convert("RGBA")
    alpha = image.getchannel("A")
    if max(corners(alpha)) > 12:
        alpha = key_mask(image)
        image.putalpha(alpha)

    visible = alpha.point(lambda pixel: 255 if pixel >= 32 else 0)
    bounds = visible.getbbox()
    opaque = visible.histogram()[255]
    if bounds is None or not 0.02 < opaque / (image.width * image.height) < 0.96:
        raise Problem(422, "icon_background_invalid")

    left, top, right, bottom = bounds
    trophy = image.crop(
        (
            max(0, left - 2),
            max(0, top - 2),
            min(image.width, right + 2),
            min(image.height, bottom + 2),
        )
    )
    trophy.thumbnail((TROPHY_SIZE, TROPHY_SIZE), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE))
    canvas.alpha_composite(
        trophy, ((CANVAS_SIZE - trophy.width) // 2, (CANVAS_SIZE - trophy.height) // 2)
    )
    return encode_webp(canvas)
