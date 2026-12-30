from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

AssignmentQuestionType = Literal["multiple_choice", "short_answer"]


class AssignmentQuestionResponse(BaseModel):
    id: int
    question_number: int
    question_type: AssignmentQuestionType
    prompt: str
    options: list[str] | None = None
    user_answer: str | None = None
    is_correct: bool | None = None
    correct_answer: str | None = None
    explanation: str | None = None
    answered_at: datetime | None = None


class AssignmentSummaryResponse(BaseModel):
    id: int
    name: str
    filename: str | None = None
    deadline: datetime | None = None
    created_at: datetime
    total_questions: int
    answered_count: int
    correct_count: int


class AssignmentDetailResponse(AssignmentSummaryResponse):
    questions: list[AssignmentQuestionResponse]


class AssignmentUpdateRequest(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    deadline: datetime | None = None


class AnswerSubmitRequest(BaseModel):
    answer: str = Field(..., min_length=1, max_length=8000)
