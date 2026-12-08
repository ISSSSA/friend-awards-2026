from pathlib import Path
from tempfile import TemporaryDirectory

from imageio_ffmpeg import get_ffmpeg_exe

from awards.video import execute


def make_test_clip(landscape: Path) -> bytes:
    with TemporaryDirectory(prefix="awards-test-clip-") as directory:
        output = Path(directory) / "preview.mp4"
        execute(
            [
                get_ffmpeg_exe(),
                "-nostdin",
                "-v",
                "error",
                "-loop",
                "1",
                "-i",
                str(landscape),
                "-vf",
                "scale=960:540",
                "-t",
                "4",
                "-c:v",
                "libx264",
                "-threads",
                "2",
                "-pix_fmt",
                "yuv420p",
                "-movflags",
                "+faststart",
                str(output),
            ],
            timeout=20,
        )
        return output.read_bytes()
