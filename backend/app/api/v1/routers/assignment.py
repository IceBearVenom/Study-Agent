import shutil
import tempfile
from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from google.genai import errors
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import SUBJECTS_DIR, SubjectSession, open_material_db, safe_name
from app.models.assignment import Assignment, AssignmentQuestion
from app.models.subject import Subject
from app.schemas.assignment import (
    AnswerSubmitRequest,
    AssignmentDetailResponse,
    AssignmentQuestionResponse,
    AssignmentSummaryResponse,
    AssignmentUpdateRequest,
)
from app.services import assignment_service

router = APIRouter()

SUPPORTED_SUFFIXES = {".pdf", ".docx", ".pptx"}
MAX_UPLOAD_BYTES = 20 * 1024 * 1024


def get_subject(subject_id: int) -> Subject:
    with SubjectSession() as db:
        subject = db.get(Subject, subject_id)
        if not subject:
            raise HTTPException(404, "Subject not found")
        db.expunge(subject)
        return subject


def get_subject_db(subject: Subject = Depends(get_subject)):
    with open_material_db(subject.folder) as db:
        yield db


def _ai_error(error: Exception) -> HTTPException:
    print("AI error:", repr(error))
    code = getattr(error, "code", None)
    if code == 429:
        return HTTPException(429, "AI rate limit reached, please try again shortly")
    if code == 503:
        return HTTPException(
            503,
            "Gemini is temporarily experiencing high demand. Please try again in a few seconds.",
        )
    if code in (401, 403):
        return HTTPException(401, "Invalid Gemini API key. Please check your key in Settings.")
    return HTTPException(502, f"The AI service failed: {error}")


def _load_assignment(db: Session, assignment_id: int) -> Assignment:
    stmt = (
        select(Assignment)
        .options(selectinload(Assignment.questions))
        .where(Assignment.id == assignment_id)
    )
    assignment = db.scalars(stmt).first()
    if not assignment:
        raise HTTPException(404, "Assignment not found")
    return assignment


def _parse_deadline(raw: str | None) -> datetime | None:
    if not raw or not raw.strip():
        return None
    try:
        return datetime.fromisoformat(raw.strip().replace("Z", "+00:00"))
    except ValueError:
        raise HTTPException(422, "Invalid deadline format; use ISO datetime (e.g. 2026-12-31T23:59)")


@router.post(
    "",
    response_model=AssignmentDetailResponse,
    status_code=status.HTTP_201_CREATED,
)
def upload_assignment(
    file: UploadFile = File(...),
    deadline: str | None = Form(None),
    subject: Subject = Depends(get_subject),
    db: Session = Depends(get_subject_db),
):
    """Upload a PDF, DOCX, or PPTX assignment, parse its questions, and save in assignments/."""
    name = file.filename or ""
    suffix = Path(name).suffix.lower()
    if suffix not in SUPPORTED_SUFFIXES:
        raise HTTPException(415, "Only PDF, DOCX and PPTX files are supported")
    if file.size and file.size > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "File is larger than 20 MB")
    parsed_deadline = _parse_deadline(deadline)

    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / f"upload{suffix}"
        with path.open("wb") as target:
            shutil.copyfileobj(file.file, target)
        if path.stat().st_size > MAX_UPLOAD_BYTES:
            raise HTTPException(413, "File is larger than 20 MB")

        try:
            assignment = assignment_service.add_assignment(
                db, subject, name, str(path), deadline=parsed_deadline
            )
        except (errors.APIError, RuntimeError) as error:
            raise _ai_error(error)
        except Exception as error:
            raise HTTPException(422, f"Could not process the assignment file: {error}")

        stem = safe_name(Path(name).stem) or "assignment"
        assignment.filename = f"{assignment.id}_{stem}{suffix}"
        assignments_dir = SUBJECTS_DIR / subject.folder / "assignments"
        assignments_dir.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, assignments_dir / assignment.filename)
        db.commit()
        db.refresh(assignment)
        return assignment_service.to_detail_response(assignment)


@router.get("", response_model=list[AssignmentSummaryResponse])
def list_assignments(db: Session = Depends(get_subject_db)):
    stmt = (
        select(Assignment)
        .options(selectinload(Assignment.questions))
        .order_by(Assignment.id.desc())
    )
    assignments = db.scalars(stmt).all()
    return [assignment_service.to_summary_response(a) for a in assignments]


@router.get("/{assignment_id}", response_model=AssignmentDetailResponse)
def get_assignment(assignment_id: int, db: Session = Depends(get_subject_db)):
    assignment = _load_assignment(db, assignment_id)
    return assignment_service.to_detail_response(assignment)


@router.patch("/{assignment_id}", response_model=AssignmentSummaryResponse)
def update_assignment(
    assignment_id: int,
    payload: AssignmentUpdateRequest,
    db: Session = Depends(get_subject_db),
):
    assignment = _load_assignment(db, assignment_id)
    if "name" in payload.model_fields_set and payload.name is not None:
        cleaned = payload.name.strip()
        if not cleaned:
            raise HTTPException(422, "Assignment name cannot be empty")
        assignment.name = cleaned
    if "deadline" in payload.model_fields_set:
        assignment.deadline = payload.deadline
    db.commit()
    db.refresh(assignment)
    return assignment_service.to_summary_response(assignment)


@router.delete("/{assignment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_assignment(
    assignment_id: int,
    subject: Subject = Depends(get_subject),
    db: Session = Depends(get_subject_db),
):
    assignment = db.get(Assignment, assignment_id)
    if not assignment:
        raise HTTPException(404, "Assignment not found")
    if assignment.filename:
        (SUBJECTS_DIR / subject.folder / "assignments" / assignment.filename).unlink(
            missing_ok=True
        )
    db.delete(assignment)
    db.commit()


@router.post(
    "/{assignment_id}/questions/{question_id}/check",
    response_model=AssignmentQuestionResponse,
)
def check_question_answer(
    assignment_id: int,
    question_id: int,
    payload: AnswerSubmitRequest,
    subject: Subject = Depends(get_subject),
    db: Session = Depends(get_subject_db),
):
    """Submit a student's answer for one question; AI grades it and returns an explanation."""
    question = db.scalars(
        select(AssignmentQuestion).where(
            AssignmentQuestion.id == question_id,
            AssignmentQuestion.assignment_id == assignment_id,
        )
    ).first()
    if not question:
        raise HTTPException(404, "Assignment question not found")

    try:
        updated = assignment_service.check_answer(db, subject, question, payload.answer)
    except ValueError as error:
        raise HTTPException(422, str(error))
    except (errors.APIError, RuntimeError) as error:
        raise _ai_error(error)

    return assignment_service.to_question_response(updated)


@router.post("/{assignment_id}/reset", response_model=AssignmentDetailResponse)
def reset_assignment_answers(
    assignment_id: int,
    db: Session = Depends(get_subject_db),
):
    """Reset all student answers and feedback for an assignment."""
    assignment = _load_assignment(db, assignment_id)
    assignment_service.reset_assignment(db, assignment)
    return assignment_service.to_detail_response(assignment)
