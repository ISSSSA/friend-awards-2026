from io import BytesIO
from wave import open as wave_open

ADMIN_MUSIC = "/api/admin/music"
BONUS_TRACK = "/api/music/bonus"


def wav_sample() -> bytes:
    file = BytesIO()
    with wave_open(file, "wb") as track:
        track.setnchannels(1)
        track.setsampwidth(2)
        track.setframerate(8000)
        track.writeframes(b"\x00\x00" * 8000)
    return file.getvalue()


def test_organizer_replaces_track_and_guests_can_play_it(organizer, participant, visitor):
    assert organizer.get(ADMIN_MUSIC).json() is None
    assert visitor.get(BONUS_TRACK).status_code == 404
    assert participant.get(ADMIN_MUSIC).status_code == 403
    assert participant.delete(ADMIN_MUSIC).status_code == 403

    files = {"file": ("sample.wav", wav_sample(), "audio/wav")}
    assert participant.put(ADMIN_MUSIC, data={"title": "Проверка"}, files=files).status_code == 403

    response = organizer.put(ADMIN_MUSIC, data={"title": "  Первая запись  "}, files=files)
    assert response.status_code == 200
    first = response.json()
    assert first["title"] == "Первая запись"
    assert organizer.get(ADMIN_MUSIC).json() == first

    partial = visitor.get(BONUS_TRACK, headers={"Range": "bytes=0-127"})
    assert partial.status_code == 206
    assert partial.headers["content-type"] == "audio/mpeg"
    assert len(partial.content) == 128

    invalid = organizer.put(
        ADMIN_MUSIC, data={"title": "Чужой формат"}, files={"file": ("x.mp3", b"not audio")}
    )
    assert invalid.status_code == 415
    assert organizer.get(ADMIN_MUSIC).json() == first

    replacement = organizer.put(ADMIN_MUSIC, data={"title": "Вторая запись"}, files=files).json()
    assert replacement["title"] == "Вторая запись"
    assert replacement["version"] != first["version"]
    assert visitor.get(BONUS_TRACK, params={"v": first["version"]}).status_code == 404
    assert visitor.get(BONUS_TRACK, params={"v": replacement["version"]}).status_code == 200

    assert organizer.delete(ADMIN_MUSIC).status_code == 204
    assert organizer.get(ADMIN_MUSIC).json() is None
    assert visitor.get(BONUS_TRACK).status_code == 404
