from datetime import UTC
from typing import Annotated
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, SecretStr, model_validator

Title = Annotated[str, Field(min_length=1, max_length=100)]
Description = Annotated[str, Field(max_length=1000)]
Position = Annotated[int, Field(ge=0, le=999)]


class FormValues(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")


class SeasonDetails(FormValues):
    title: Annotated[str, Field(min_length=1, max_length=120)]
    opens_at: AwareDatetime
    closes_at: AwareDatetime
    timezone: Annotated[str, Field(min_length=1, max_length=80)] = "Europe/Moscow"

    @model_validator(mode="after")
    def validate_calendar(self):
        if self.opens_at >= self.closes_at:
            raise ValueError("Closing time must follow opening time")
        try:
            ZoneInfo(self.timezone)
        except (ValueError, ZoneInfoNotFoundError) as error:
            raise ValueError("Unknown IANA timezone") from error
        self.opens_at = self.opens_at.astimezone(UTC)
        self.closes_at = self.closes_at.astimezone(UTC)
        return self


class NominationDetails(FormValues):
    title: Title
    description: Description = ""
    icon_subject: Annotated[str, Field(max_length=200)] = ""
    position: Position = 0


class NominationQuoteRequest(FormValues):
    title: Title


class NominationQuote(BaseModel):
    description: str


class VoteChoice(FormValues):
    nominee_id: Annotated[int, Field(gt=0)]


class InviteDetails(FormValues):
    label: Annotated[str, Field(min_length=1, max_length=120)]


class AdminLogin(FormValues):
    token: SecretStr
