from pydantic import BaseModel, ConfigDict
from datetime import datetime


class MaterialSummaryResponse(BaseModel):
    id: int
    material_id: int
    content: str
    version: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SubjectSummaryResponse(BaseModel):
    id: int
    subject_id: int
    content: str
    version: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
