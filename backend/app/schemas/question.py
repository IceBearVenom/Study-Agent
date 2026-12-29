from typing import Literal

from pydantic import BaseModel, Field

DifficultyLevel = Literal["easy", "medium", "hard", "hots"]


class QuestionGenerateRequest(BaseModel):
    difficulty: DifficultyLevel = "medium"
    count: int = Field(5, ge=1, le=20)
    material_ids: list[int] | None = None
    include_answers: bool = True
    topic: str | None = Field(None, max_length=300)


class GeneratedQuestion(BaseModel):
    number: int = Field(..., ge=1)
    question_type: str = Field(..., min_length=1, max_length=120)
    prompt: str = Field(..., min_length=1)
    options: list[str] | None = None
    answer: str | None = None
    explanation: str | None = None
    source_reference: str | None = None


class QuestionSetResponse(BaseModel):
    title: str
    subject_name: str
    difficulty: DifficultyLevel
    detected_question_types: list[str]
    source_materials: list[str]
    reference_file_name: str | None = None
    include_answers: bool
    questions: list[GeneratedQuestion]
    preview_markdown: str


class QuestionPdfRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    subject_name: str | None = Field(None, max_length=200)
    difficulty: DifficultyLevel = "medium"
    detected_question_types: list[str] = Field(default_factory=list)
    source_materials: list[str] = Field(default_factory=list)
    reference_file_name: str | None = Field(None, max_length=255)
    questions: list[GeneratedQuestion] = Field(..., min_length=1, max_length=50)
    include_answers: bool = True
