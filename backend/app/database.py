import re
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.pool import NullPool
from sqlalchemy.orm import DeclarativeBase, sessionmaker

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
SUBJECTS_DIR = DATA_DIR / "Subjects"
SUBJECTS_DIR.mkdir(parents=True, exist_ok=True)

# list of subjects
subject_engine = create_engine(f"sqlite:///{DATA_DIR / 'subject.db'}")
SubjectSession = sessionmaker(bind=subject_engine)


class SubjectModelBase(DeclarativeBase):
    pass


class MaterialModelBase(DeclarativeBase):
    pass


def init_db():
    SubjectModelBase.metadata.create_all(subject_engine)


def safe_name(name: str) -> str:
    """Make a name usable as a Windows file or folder name."""
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "", name).strip(" .")[:80].rstrip(" .")
    if re.fullmatch(r"(?i)(con|prn|aux|nul|com\d|lpt\d)(\..*)?", name):
        name = f"_{name}"
    return name


def open_material_db(folder: str):
    """data/Subjects/<folder>/<folder>.db, with materials/ and assignments/ folders beside it."""
    path = SUBJECTS_DIR / folder
    (path / "materials").mkdir(parents=True, exist_ok=True)
    (path / "assignments").mkdir(parents=True, exist_ok=True)
    # NullPool closes the file after use, so Windows lets us rename or delete it
    engine = create_engine(f"sqlite:///{path / f'{folder}.db'}", poolclass=NullPool)
    MaterialModelBase.metadata.create_all(engine)
    return sessionmaker(bind=engine)()
