import json
import shutil
import tempfile
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile
from google.genai import errors
from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.database import SubjectSession, open_material_db, safe_name
from app.models.subject import Subject
from app.schemas.question import (
    DifficultyLevel,
    QuestionGenerateRequest,
    QuestionPdfRequest,
    QuestionSetResponse,
)
from app.services import question_pdf_service, question_service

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


def get_material_db(subject: Subject = Depends(get_subject)):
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


def _pdf_filename(subject_name: str, difficulty: str, include_answers: bool) -> str:
    stem = safe_name(subject_name) or "subject"
    suffix = "_with_answers" if include_answers else ""
    return f"{stem}_{difficulty}_questions{suffix}.pdf"


def _parse_material_ids(raw: str | None) -> list[int] | None:
    if not raw or not raw.strip():
        return None
    text = raw.strip()
    try:
        if text.startswith("["):
            parsed = json.loads(text)
            if not isinstance(parsed, list):
                raise ValueError("material_ids must be a list of integers")
            ids = [int(item) for item in parsed]
        else:
            ids = [int(part.strip()) for part in text.split(",") if part.strip()]
        return ids or None
    except (ValueError, TypeError):
        raise HTTPException(422, "material_ids must be a JSON array or comma-separated integers")


def _extract_optional_reference(reference_file: UploadFile | None) -> tuple[str | None, str | None]:
    if not reference_file or not reference_file.filename:
        return None, None
    name = reference_file.filename
    suffix = Path(name).suffix.lower()
    if suffix not in SUPPORTED_SUFFIXES:
        raise HTTPException(415, "Reference file must be PDF, DOCX, or PPTX")
    if reference_file.size and reference_file.size > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "Reference file is larger than 20 MB")

    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / f"reference{suffix}"
        with path.open("wb") as target:
            shutil.copyfileobj(reference_file.file, target)
        if path.stat().st_size > MAX_UPLOAD_BYTES:
            raise HTTPException(413, "Reference file is larger than 20 MB")
        try:
            text = question_service.extract_reference_text(str(path))
        except Exception as error:
            raise HTTPException(422, f"Could not read reference file: {error}")
        return text, name


def _build_generate_payload(
    difficulty: DifficultyLevel,
    count: int,
    material_ids: str | None,
    include_answers: bool,
    topic: str | None,
) -> QuestionGenerateRequest:
    parsed_ids = _parse_material_ids(material_ids)
    try:
        return QuestionGenerateRequest(
            difficulty=difficulty,
            count=count,
            material_ids=parsed_ids,
            include_answers=include_answers,
            topic=topic or None,
        )
    except ValidationError as error:
        raise HTTPException(422, error.errors())


@router.post("/generate", response_model=QuestionSetResponse)
def generate_questions(
    difficulty: DifficultyLevel = Form("medium"),
    count: int = Form(5),
    material_ids: str | None = Form(None),
    include_answers: bool = Form(True),
    topic: str | None = Form(None),
    reference_file: UploadFile | None = File(None),
    subject: Subject = Depends(get_subject),
    db: Session = Depends(get_material_db),
):
    """Generate difficulty-calibrated questions from the subject's uploaded materials,
    optionally guided by an uploaded lecturer exercise/reference file for question types."""
    payload = _build_generate_payload(difficulty, count, material_ids, include_answers, topic)
    ref_text, ref_name = _extract_optional_reference(reference_file)
    try:
        return question_service.generate_questions(
            db,
            subject,
            subject.folder,
            payload,
            reference_text=ref_text,
            reference_file_name=ref_name,
        )
    except ValueError as error:
        raise HTTPException(422, str(error))
    except (errors.APIError, RuntimeError) as error:
        raise _ai_error(error)


@router.post("/export-pdf")
def export_questions_pdf(
    payload: QuestionPdfRequest,
    subject: Subject = Depends(get_subject),
):
    """Render a generated question set into a downloadable A4 PDF."""
    try:
        pdf_bytes = question_pdf_service.render_questions_pdf(
            payload, subject_name=payload.subject_name or subject.name
        )
    except Exception as error:
        raise HTTPException(500, f"Could not generate PDF: {error}")

    filename = _pdf_filename(
        payload.subject_name or subject.name,
        payload.difficulty,
        payload.include_answers,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/generate-pdf")
def generate_questions_pdf(
    difficulty: DifficultyLevel = Form("medium"),
    count: int = Form(5),
    material_ids: str | None = Form(None),
    include_answers: bool = Form(True),
    topic: str | None = Form(None),
    reference_file: UploadFile | None = File(None),
    subject: Subject = Depends(get_subject),
    db: Session = Depends(get_material_db),
):
    """Generate questions and immediately return them as a downloadable A4 PDF."""
    payload = _build_generate_payload(difficulty, count, material_ids, include_answers, topic)
    ref_text, ref_name = _extract_optional_reference(reference_file)
    try:
        generated = question_service.generate_questions(
            db,
            subject,
            subject.folder,
            payload,
            reference_text=ref_text,
            reference_file_name=ref_name,
        )
    except ValueError as error:
        raise HTTPException(422, str(error))
    except (errors.APIError, RuntimeError) as error:
        raise _ai_error(error)

    pdf_payload = QuestionPdfRequest(
        title=generated.title,
        subject_name=generated.subject_name,
        difficulty=generated.difficulty,
        detected_question_types=generated.detected_question_types,
        source_materials=generated.source_materials,
        reference_file_name=generated.reference_file_name,
        questions=generated.questions,
        include_answers=generated.include_answers,
    )
    try:
        pdf_bytes = question_pdf_service.render_questions_pdf(
            pdf_payload, subject_name=subject.name
        )
    except Exception as error:
        raise HTTPException(500, f"Could not generate PDF: {error}")

    filename = _pdf_filename(subject.name, generated.difficulty, generated.include_answers)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
