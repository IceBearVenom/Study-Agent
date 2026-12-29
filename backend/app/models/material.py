from datetime import datetime

from sqlalchemy import ForeignKey, LargeBinary, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import MaterialModelBase as Base


class Material(Base):
    __tablename__ = "materials"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    summary: Mapped[str]
    filename: Mapped[str | None]  # file inside materials/
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())
    pages: Mapped[list["DocumentPage"]] = relationship(cascade="all, delete-orphan")
    chunks: Mapped[list["Chunk"]] = relationship(cascade="all, delete-orphan")


class DocumentPage(Base):
    __tablename__ = "document_pages"

    id: Mapped[int] = mapped_column(primary_key=True)
    material_id: Mapped[int] = mapped_column(ForeignKey("materials.id"), index=True)
    page_number: Mapped[int]
    content: Mapped[str]


class Chunk(Base):
    __tablename__ = "chunks"

    id: Mapped[int] = mapped_column(primary_key=True)
    material_id: Mapped[int] = mapped_column(ForeignKey("materials.id"), index=True)
    chunk_index: Mapped[int]
    content: Mapped[str]
    page_start: Mapped[int | None]
    page_end: Mapped[int | None]
    token_count: Mapped[int | None]
    embedding: Mapped[bytes] = mapped_column(LargeBinary)


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    role: Mapped[str]  # "user" or "assistant"
    content: Mapped[str]
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())
