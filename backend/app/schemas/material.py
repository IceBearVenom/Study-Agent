from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class MaterialResponse(BaseModel):
    id: int
    name: str
    summary: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=4000)
    quote: str | None = Field(None, max_length=4000)


class ChatMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
