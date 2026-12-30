from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import MaterialModelBase as Base


class Assignment(Base):
    __tablename__ = "assignments"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    filename: Mapped[str | None]  # stored inside data/Subjects/<folder>/assignments/
    deadline: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())
    questions: Mapped[list["AssignmentQuestion"]] = relationship(
        cascade="all, delete-orphan",
        order_by="AssignmentQuestion.question_number",
    )


class AssignmentQuestion(Base):
    __tablename__ = "assignment_questions"

    id: Mapped[int] = mapped_column(primary_key=True)
    assignment_id: Mapped[int] = mapped_column(ForeignKey("assignments.id"), index=True)
    question_number: Mapped[int]
    question_type: Mapped[str]  # "multiple_choice" or "short_answer"
    prompt: Mapped[str]
    options_json: Mapped[str | None]  # JSON list[str] for multiple_choice
    user_answer: Mapped[str | None]
    is_correct: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    correct_answer: Mapped[str | None]
    explanation: Mapped[str | None]
    answered_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
