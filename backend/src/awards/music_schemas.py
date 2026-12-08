from pydantic import BaseModel


class BonusTrackView(BaseModel):
    title: str
    version: str
