from typing import Literal

from pydantic import StrictBool

from .schemas import FormValues


class FrameSettings(FormValues):
    style: Literal["aqua", "mint", "pearl", "none"]
    follows_cursor: StrictBool
