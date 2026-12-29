from datetime import datetime

from sqlalchemy import Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import SettingsModelBase


class UserSettings(SettingsModelBase):
    __tablename__ = "user_settings"

    id: Mapped[int] = mapped_column(primary_key=True, default=1)
    name: Mapped[str] = mapped_column(String(150), default="")
    semester: Mapped[int | None] = mapped_column(Integer, nullable=True)
    major: Mapped[str] = mapped_column(String(150), default="")
    university: Mapped[str] = mapped_column(String(200), default="")
    student_id: Mapped[str] = mapped_column(String(80), default="")
    bio: Mapped[str] = mapped_column(String(500), default="")
    gemini_api_key: Mapped[str] = mapped_column(String(500), default="")
    updated_at: Mapped[datetime] = mapped_column(
        server_default=func.now(),
        onupdate=func.now(),
    )
