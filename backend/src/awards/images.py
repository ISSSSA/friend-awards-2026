import warnings
from io import BytesIO

from PIL import Image, ImageOps, UnidentifiedImageError

from .errors import Problem


def load_image(data: bytes, size: int) -> Image.Image:
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(BytesIO(data), formats=["JPEG", "PNG", "WEBP"]) as original:
                if (
                    original.width * original.height > 32_000_000
                    or getattr(original, "n_frames", 1) != 1
                ):
                    raise ValueError("Unsupported dimensions or animation")
                image = ImageOps.exif_transpose(original)
                image.thumbnail((size, size), Image.Resampling.LANCZOS)
                has_alpha = "A" in image.getbands() or "transparency" in image.info
                return image.convert("RGBA" if has_alpha else "RGB")
    except (
        UnidentifiedImageError,
        OSError,
        ValueError,
        Image.DecompressionBombError,
        Image.DecompressionBombWarning,
    ) as error:
        raise Problem(415, "image_invalid") from error


def encode_webp(image: Image.Image) -> bytes:
    target = BytesIO()
    image.save(target, format="WEBP", quality=86)
    return target.getvalue()


def webp(data: bytes, size: int = 1280) -> bytes:
    return encode_webp(load_image(data, size))
