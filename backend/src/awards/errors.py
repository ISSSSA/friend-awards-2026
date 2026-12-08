from fastapi import HTTPException


class Problem(HTTPException):
    def __init__(self, status: int, code: str):
        super().__init__(status, code)


class GenerationUnavailable(Exception):
    pass
