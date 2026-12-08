from time import monotonic, sleep

from awards.settings import settings


def test_local_api_processes_icons_with_embedded_worker(organizer, monkeypatch, icon_provider):
    monkeypatch.setattr(settings, "run_icon_worker", True)
    created = organizer.post("/api/admin/nominations", json={"title": "Мем года"})
    assert created.status_code == 201
    assert created.json()["icon_status"] == "queued"

    with organizer:
        deadline = monotonic() + 5
        while True:
            [nomination] = organizer.get("/api/admin/overview").json()["nominations"]
            if nomination["icon_status"] == "ready" or monotonic() >= deadline:
                break
            sleep(0.05)

        assert nomination["icon_status"] == "ready"
        assert organizer.get(nomination["icon_url"]).headers["content-type"] == "image/webp"
