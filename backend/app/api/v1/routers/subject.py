import shutil

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import SUBJECTS_DIR, SubjectSession, open_material_db, safe_name
from app.models.subject import Subject
from app.schemas.subject import SubjectCreate, SubjectResponse

router = APIRouter()


def get_db():
    with SubjectSession() as db:
        yield db


def find_subject(subject_id: int, db: Session = Depends(get_db)) -> Subject:
    subject = db.get(Subject, subject_id)
    if not subject:
        raise HTTPException(404, "Subject not found")
    return subject


def new_folder(name: str, db: Session, current_id: int | None = None) -> str:
    folder = safe_name(name)
    if not folder:
        raise HTTPException(422, "Subject name has no usable characters")
    for other in db.scalars(select(Subject)):
        if other.id != current_id and other.folder.casefold() == folder.casefold():
            raise HTTPException(409, "A subject with this name already exists")
    return folder


@router.get("/", response_model=list[SubjectResponse])
def list_subjects(db: Session = Depends(get_db)):
    return db.scalars(select(Subject).order_by(Subject.id)).all()


@router.get("/{subject_id}", response_model=SubjectResponse)
def get_subject(subject: Subject = Depends(find_subject)):
    return subject


@router.post("/", response_model=SubjectResponse, status_code=status.HTTP_201_CREATED)
def add_subject(payload: SubjectCreate, db: Session = Depends(get_db)):
    folder = new_folder(payload.name, db)
    subject = Subject(**payload.model_dump(), folder=folder)
    db.add(subject)
    open_material_db(folder).close()  # creates the folder, .db and materials/
    db.commit()
    db.refresh(subject)
    return subject


@router.put("/{subject_id}", response_model=SubjectResponse)
def update_subject(payload: SubjectCreate, subject: Subject = Depends(find_subject),
                   db: Session = Depends(get_db)):
    folder = new_folder(payload.name, db, subject.id)
    if folder != subject.folder:
        try:
            path = (SUBJECTS_DIR / subject.folder).rename(SUBJECTS_DIR / folder)
            (path / f"{subject.folder}.db").rename(path / f"{folder}.db")
        except OSError:
            raise HTTPException(409, "Could not rename the folder. Is a file in it open?")
        subject.folder = folder
    for key, value in payload.model_dump().items():
        setattr(subject, key, value)
    db.commit()
    db.refresh(subject)
    return subject


@router.delete("/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subject(subject: Subject = Depends(find_subject), db: Session = Depends(get_db)):
    path = SUBJECTS_DIR / subject.folder
    if path.exists():
        try:
            shutil.rmtree(path)
        except OSError:
            raise HTTPException(409, "Could not delete the folder. Is a file in it open?")
    db.delete(subject)
    db.commit()
