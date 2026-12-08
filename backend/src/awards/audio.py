from pathlib import Path
from subprocess import DEVNULL, TimeoutExpired, run
from tempfile import TemporaryDirectory

from imageio_ffmpeg import get_ffmpeg_exe

from .errors import Problem
from .settings import settings


def audio_format(data: bytes) -> str:
    if data.startswith(b"RIFF") and data[8:12] == b"WAVE":
        return "wav"
    if data[4:8] == b"ftyp":
        return "mov"
    if data.startswith(b"OggS"):
        return "ogg"
    if data.startswith(b"fLaC"):
        return "flac"
    if data.startswith(b"ID3") or (len(data) >= 2 and data[0] == 255 and data[1] & 224 == 224):
        return "mp3"
    raise Problem(415, "audio_invalid")


def encode_audio(data: bytes) -> bytes:
    file_format = audio_format(data)
    with TemporaryDirectory(prefix="awards-audio-") as directory:
        source = Path(directory) / "input"
        track = Path(directory) / "track.mp3"
        source.write_bytes(data)
        command = [
            get_ffmpeg_exe(),
            "-nostdin",
            "-v",
            "error",
            "-xerror",
            "-protocol_whitelist",
            "file,pipe",
            "-f",
            file_format,
            "-i",
            str(source),
            "-map",
            "0:a:0",
            "-map_metadata",
            "-1",
            "-ac",
            "2",
            "-ar",
            "44100",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "160k",
            "-fs",
            str(settings.upload_limit + 1),
            str(track),
        ]
        try:
            result = run(command, stdout=DEVNULL, stderr=DEVNULL, timeout=90, check=False)
        except (OSError, TimeoutExpired) as error:
            raise Problem(422, "audio_failed") from error
        if result.returncode or not track.is_file() or track.stat().st_size == 0:
            raise Problem(422, "audio_failed")
        if track.stat().st_size > settings.upload_limit:
            raise Problem(413, "file_too_large")
        return track.read_bytes()
