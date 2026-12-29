from pydantic import BaseModel, ConfigDict
from datetime import datetime


class MaterialBase(BaseModel):
    title: str


class MaterialCreate(MaterialBase):
    subject_id: int


class MaterialResponse(MaterialBase):
    id: int
    subject_id: int
    file_name: str
    file_type: str
    file_size: int
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
