from datetime import datetime

from awards.routes_suggestions import PAGE_SIZE

SUGGESTIONS = "/api/nomination-suggestions"
ADMIN_SUGGESTIONS = "/api/admin/nomination-suggestions"


def test_suggestions_require_login_and_list_requires_admin(visitor, participant, organizer):
    assert visitor.post(SUGGESTIONS, json={"text": "Идея"}).status_code == 401
    assert visitor.get(ADMIN_SUGGESTIONS).status_code == 401
    assert participant.get(ADMIN_SUGGESTIONS).status_code == 403
    assert organizer.get(ADMIN_SUGGESTIONS).json() == {"items": [], "next_before": None}


def test_participant_can_suggest_in_draft_without_adding_a_nomination(participant, organizer):
    assert participant.get("/api/season").json()["state"] == "draft"
    payload = {"text": "  Открытие года\nНовая категория премии.  "}
    assert participant.post(SUGGESTIONS, json=payload).status_code == 204
    assert participant.post(SUGGESTIONS, json=payload).status_code == 204
    entries = organizer.get(ADMIN_SUGGESTIONS).json()["items"]
    assert len(entries) == 1
    assert entries[0]["text"] == "Открытие года\nНовая категория премии."
    assert entries[0]["author"] == "Участник"
    assert datetime.fromisoformat(entries[0]["created_at"]).tzinfo is not None
    assert organizer.get("/api/admin/overview").json()["nominations"] == []


def test_invalid_suggestions_are_not_saved(participant, organizer):
    for text in ("", "  \n\t ", "Я" * 501, "текст\x00"):
        assert participant.post(SUGGESTIONS, json={"text": text}).status_code == 422
    assert organizer.get(ADMIN_SUGGESTIONS).json()["items"] == []
    assert participant.post(SUGGESTIONS, json={"text": "Я" * 500}).status_code == 204


def test_admin_can_read_all_pages(participant, organizer):
    for index in range(PAGE_SIZE + 1):
        response = participant.post(SUGGESTIONS, json={"text": f"Предложение {index}"})
        assert response.status_code == 204
    first = organizer.get(ADMIN_SUGGESTIONS).json()
    assert len(first["items"]) == PAGE_SIZE
    assert first["items"][0]["text"] == f"Предложение {PAGE_SIZE}"
    assert first["next_before"] == first["items"][-1]["id"]
    second = organizer.get(ADMIN_SUGGESTIONS, params={"before": first["next_before"]}).json()
    assert [item["text"] for item in second["items"]] == ["Предложение 0"]
    assert second["next_before"] is None
