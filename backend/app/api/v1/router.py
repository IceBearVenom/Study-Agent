from fastapi import APIRouter

from app.api.v1.routers.assignment import router as assignment_router
from app.api.v1.routers.material import router as material_router
from app.api.v1.routers.question import router as question_router
from app.api.v1.routers.settings import router as settings_router
from app.api.v1.routers.subject import router as subject_router

router = APIRouter()

router.include_router(subject_router, prefix="/subjects", tags=["subjects"])
router.include_router(
    material_router, prefix="/subjects/{subject_id}", tags=["materials"]
)
router.include_router(
    question_router, prefix="/subjects/{subject_id}/questions", tags=["questions"]
)
router.include_router(
    assignment_router, prefix="/subjects/{subject_id}/assignments", tags=["assignments"]
)
router.include_router(settings_router, prefix="/settings", tags=["settings"])