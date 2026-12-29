from typing import Literal

from pydantic import BaseModel, Field


class ProfileUpdateRequest(BaseModel):
    name: str = Field("", max_length=150)
    semester: int | None = Field(None, ge=1, le=20)
    major: str = Field("", max_length=150)
    university: str = Field("", max_length=200)
    student_id: str = Field("", max_length=80)
    bio: str = Field("", max_length=500)


class ApiKeyUpdateRequest(BaseModel):
    api_key: str = Field(..., min_length=1, max_length=500)


class SettingsResponse(BaseModel):
    name: str
    semester: int | None
    major: str
    university: str
    student_id: str
    bio: str
    has_api_key: bool
    masked_api_key: str
    api_key_source: Literal["database", "env", "none"]
    chat_model: str
