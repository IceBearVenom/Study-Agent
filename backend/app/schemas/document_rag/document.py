from pydantic import BaseModel, ConfigDict


class DocumentPageResponse(BaseModel):
    id: int
    material_id: int
    page_number: int
    content: str

    model_config = ConfigDict(from_attributes=True)
