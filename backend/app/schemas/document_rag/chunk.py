from pydantic import BaseModel, ConfigDict


class ChunkResponse(BaseModel):
    id: int
    material_id: int
    chunk_index: int
    content: str
    page_start: int | None = None
    page_end: int | None = None
    token_count: int | None = None

    model_config = ConfigDict(from_attributes=True)
