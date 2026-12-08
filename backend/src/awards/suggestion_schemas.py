from typing import Annotated

from pydantic import AwareDatetime, BaseModel, Field

from .schemas import FormValues


class SuggestionInput(FormValues):
    text: Annotated[str, Field(min_length=1, max_length=500, pattern=r"^[^\x00]+$")]


class SuggestionView(BaseModel):
    id: int
    text: str
    author: str
    created_at: AwareDatetime


class SuggestionsPage(BaseModel):
    items: list[SuggestionView]
    next_before: int | None
