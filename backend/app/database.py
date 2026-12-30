import os
import re
import sys
from pathlib import Path

from sqlalchemy import create_engine, text
from sqlalchemy.pool import NullPool
from sqlalchemy.orm import DeclarativeBase, sessionmaker


def _resolve_data_dir() -> Path:
    env_dir = os.getenv("STUDY_AGENT_DATA_DIR")
    if env_dir:
        return Path(env_dir)
    if getattr(sys, "frozen", False):
        base = Path(os.getenv("LOCALAPPDATA") or Path.home())
        return base / "StudyAgent" / "data"
    return Path(__file__).resolve().parents[1] / "data"


DATA_DIR = _resolve_data_dir()
DATA_DIR.mkdir(parents=True, exist_ok=True)
SUBJECTS_DIR = DATA_DIR / "Subjects"
SUBJECTS_DIR.mkdir(parents=True, exist_ok=True)

# list of subjects
subject_engine = create_engine(f"sqlite:///{DATA_DIR / 'subject.db'}")
SubjectSession = sessionmaker(bind=subject_engine)

# user profile & app settings (sibling of subject.db)
settings_engine = create_engine(f"sqlite:///{DATA_DIR / 'settings.db'}")
SettingsSession = sessionmaker(bind=settings_engine)


class SubjectModelBase(DeclarativeBase):
    pass


class SettingsModelBase(DeclarativeBase):
    pass


class MaterialModelBase(DeclarativeBase):
    pass


def init_db():
    SubjectModelBase.metadata.create_all(subject_engine)
    SettingsModelBase.metadata.create_all(settings_engine)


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
    # Lightweight migration for existing subject DBs created before deadline existed
    with engine.begin() as conn:
        cols = {row[1] for row in conn.execute(text("PRAGMA table_info(assignments)"))}
        if cols and "deadline" not in cols:
            conn.execute(text("ALTER TABLE assignments ADD COLUMN deadline DATETIME"))
    return sessionmaker(bind=engine)()
