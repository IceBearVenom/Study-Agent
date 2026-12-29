import shutil
import tempfile
from pathlib import Path

from fastapi import APIRouter, Body, Depends, File, HTTPException, UploadFile, status
from google.genai import errors
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import SUBJECTS_DIR, SubjectSession, open_material_db, safe_name
from app.models.material import ChatMessage, Material
from app.models.subject import Subject
from app.schemas.material import ChatMessageResponse, ChatRequest, MaterialResponse
from app.services import material_service

router = APIRouter()


def get_folder(subject_id: int) -> str:
    with SubjectSession() as db:
        subject = db.get(Subject, subject_id)
        if not subject:
            raise HTTPException(404, "Subject not found")
        return subject.folder


def get_material_db(folder: str = Depends(get_folder)):
    with open_material_db(folder) as db:
        yield db


def _ai_error(error):
    print("AI error:", repr(error))  # shows the real cause in the terminal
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


@router.post("/materials", response_model=MaterialResponse,
             status_code=status.HTTP_201_CREATED)
def upload_material(file: UploadFile = File(...), folder: str = Depends(get_folder),
                    db: Session = Depends(get_material_db)):
    name = file.filename or ""
    suffix = Path(name).suffix.lower()
    if suffix not in {".pdf", ".docx", ".pptx"}:
        raise HTTPException(415, "Only PDF, DOCX and PPTX files are supported")
    if file.size and file.size > 20 * 1024 * 1024:
        raise HTTPException(413, "File is larger than 20 MB")

    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / f"upload{suffix}"
        with path.open("wb") as target:
            shutil.copyfileobj(file.file, target)
        try:
            material = material_service.add_material(db, name, str(path))
        except (errors.APIError, RuntimeError) as error:
            raise _ai_error(error)
        except Exception as error:
            raise HTTPException(422, f"Could not process the file: {error}")

        stem = safe_name(Path(name).stem) or "material"
        material.filename = f"{material.id}_{stem}{suffix}"
        shutil.copyfile(path, SUBJECTS_DIR / folder / "materials" / material.filename)
        db.commit()
        db.refresh(material)
        return material


@router.get("/materials", response_model=list[MaterialResponse])
def list_materials(db: Session = Depends(get_material_db)):
    return db.scalars(select(Material).order_by(Material.id)).all()


@router.patch("/materials/{material_id}", response_model=MaterialResponse)
def rename_material(material_id: int,
                    name: str = Body(..., embed=True, min_length=1, max_length=255),
                    db: Session = Depends(get_material_db)):
    material = db.get(Material, material_id)
    if not material:
        raise HTTPException(404, "Material not found")
    material.name = name
    db.commit()
    db.refresh(material)
    return material


@router.delete("/materials/{material_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_material(material_id: int, folder: str = Depends(get_folder),
                    db: Session = Depends(get_material_db)):
    material = db.get(Material, material_id)
    if not material:
        raise HTTPException(404, "Material not found")
    if material.filename:
        (SUBJECTS_DIR / folder / "materials" / material.filename).unlink(missing_ok=True)
    db.delete(material)
    db.commit()


@router.post("/chat", response_model=ChatMessageResponse)
def send_message(payload: ChatRequest, db: Session = Depends(get_material_db)):
    try:
        return material_service.ask(db, payload.question, payload.quote)
    except (errors.APIError, RuntimeError) as error:
        raise _ai_error(error)


@router.get("/chat", response_model=list[ChatMessageResponse])
def chat_history(db: Session = Depends(get_material_db)):
    return db.scalars(select(ChatMessage).order_by(ChatMessage.id)).all()
