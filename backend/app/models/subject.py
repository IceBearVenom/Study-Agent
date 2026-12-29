from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import SubjectModelBase


class Subject(SubjectModelBase):
    __tablename__ = "subjects"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    credit: Mapped[int]
    lecturer: Mapped[str] = mapped_column(String(150))
    folder: Mapped[str] = mapped_column(unique=True)
