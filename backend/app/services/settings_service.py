"""User profile & Gemini API key persistence in data/settings.db."""
import os
from typing import Literal

from sqlalchemy.orm import Session

from app.database import SettingsModelBase, SettingsSession, settings_engine
from app.models.settings import UserSettings
from app.schemas.settings import ProfileUpdateRequest, SettingsResponse

DEFAULT_CHAT_MODEL = "gemini-3.5-flash-lite"


def _ensure_table():
    SettingsModelBase.metadata.create_all(settings_engine)


def get_or_create_settings(db: Session) -> UserSettings:
    _ensure_table()
    record = db.get(UserSettings, 1)
    if record is None:
        record = UserSettings(id=1)
        db.add(record)
        db.commit()
        db.refresh(record)
    return record


def get_active_api_key() -> tuple[str | None, Literal["database", "env", "none"]]:
    """Return the active Gemini API key, prioritizing settings.db over .env."""
    _ensure_table()
    with SettingsSession() as db:
        record = db.get(UserSettings, 1)
        db_key = (record.gemini_api_key or "").strip() if record else ""
        if db_key:
            return db_key, "database"

    env_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if env_key:
        return env_key, "env"
    return None, "none"


def mask_api_key(key: str | None) -> str:
    if not key:
        return ""
    clean = key.strip()
    if len(clean) <= 8:
        return "•" * len(clean)
    return f"{clean[:4]}{'•' * 12}{clean[-4:]}"


def to_settings_response(record: UserSettings) -> SettingsResponse:
    db_key = (record.gemini_api_key or "").strip()
    if db_key:
        active_key: str | None = db_key
        source: Literal["database", "env", "none"] = "database"
    else:
        env_key = (os.getenv("GEMINI_API_KEY") or "").strip()
        active_key = env_key or None
        source = "env" if env_key else "none"

    return SettingsResponse(
        name=record.name or "",
        semester=record.semester,
        major=record.major or "",
        university=record.university or "",
        student_id=record.student_id or "",
        bio=record.bio or "",
        has_api_key=bool(active_key),
        masked_api_key=mask_api_key(active_key),
        api_key_source=source,
        chat_model=DEFAULT_CHAT_MODEL,
    )


def update_profile(db: Session, payload: ProfileUpdateRequest) -> UserSettings:
    record = get_or_create_settings(db)
    record.name = payload.name.strip()
    record.semester = payload.semester
    record.major = payload.major.strip()
    record.university = payload.university.strip()
    record.student_id = payload.student_id.strip()
    record.bio = payload.bio.strip()
    db.commit()
    db.refresh(record)
    return record


def update_api_key(db: Session, api_key: str) -> UserSettings:
    cleaned = api_key.strip()
    if not cleaned:
        raise ValueError("API key cannot be empty")
    record = get_or_create_settings(db)
    record.gemini_api_key = cleaned
    db.commit()
    db.refresh(record)
    return record


def clear_api_key(db: Session) -> UserSettings:
    record = get_or_create_settings(db)
    record.gemini_api_key = ""
    db.commit()
    db.refresh(record)
    return record
