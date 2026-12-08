from pathlib import Path
from subprocess import TimeoutExpired, run
from tempfile import TemporaryDirectory

from imageio_ffmpeg import get_ffmpeg_exe

from .errors import Problem


def video_format(data: bytes) -> str | None:
    if data[4:8] == b"ftyp":
        return "mov"
    if data.startswith(bytes.fromhex("1a45dfa3")):
        return "matroska"
    return None


def encode_video(data: bytes) -> tuple[bytes, bytes]:
    file_format = video_format(data)
    if file_format is None:
        raise Problem(415, "video_invalid")
    with TemporaryDirectory(prefix="awards-video-") as directory:
        source, video, poster = (
            Path(directory) / file for file in ("input", "clip.mp4", "cover.png")
        )
        source.write_bytes(data)
        command = [
            get_ffmpeg_exe(),
            "-nostdin",
            "-v",
            "error",
            "-protocol_whitelist",
            "file,pipe",
        ]
        execute(
            [
                *command,
                "-threads",
                "2",
                "-f",
                file_format,
                "-i",
                str(source),
                "-map",
                "0:v:0",
                "-map",
                "0:a:0?",
                "-t",
                "45",
                "-map_metadata",
                "-1",
                "-filter_threads",
                "1",
                "-vf",
                "scale=w='min(1280,iw)':h='min(720,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",
                "-c:v",
                "libx264",
                "-threads",
                "2",
                "-preset",
                "veryfast",
                "-pix_fmt",
                "yuv420p",
                "-b:v",
                "1800k",
                "-maxrate",
                "2300k",
                "-bufsize",
                "4600k",
                "-c:a",
                "aac",
                "-b:a",
                "96k",
                "-movflags",
                "+faststart",
                str(video),
            ],
            timeout=75,
        )
        execute(
            [*command, "-i", str(video), "-frames:v", "1", "-threads", "1", str(poster)], timeout=15
        )
        return video.read_bytes(), poster.read_bytes()


def execute(command: list[str], timeout: int) -> None:
    try:
        result = run(command, capture_output=True, timeout=timeout, check=False)
    except (TimeoutExpired, OSError) as error:
        raise Problem(422, "video_failed") from error
    if result.returncode:
        raise Problem(422, "video_failed")
