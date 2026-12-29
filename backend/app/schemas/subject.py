from pydantic import BaseModel, ConfigDict, Field


class SubjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    credit: int = Field(..., ge=1, le=10)
    lecturer: str = Field("", max_length=150)


class SubjectCreate(SubjectBase):
    pass


class SubjectResponse(SubjectBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
