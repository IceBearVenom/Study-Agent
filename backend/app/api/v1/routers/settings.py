from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SettingsSession
from app.schemas.settings import (
    ApiKeyUpdateRequest,
    ProfileUpdateRequest,
    SettingsResponse,
)
from app.services import settings_service

router = APIRouter()


def get_db():
    with SettingsSession() as db:
        yield db


@router.get("", response_model=SettingsResponse)
def get_settings(db: Session = Depends(get_db)):
    record = settings_service.get_or_create_settings(db)
    return settings_service.to_settings_response(record)


@router.put("/profile", response_model=SettingsResponse)
def update_profile(
    payload: ProfileUpdateRequest,
    db: Session = Depends(get_db),
):
    record = settings_service.update_profile(db, payload)
    return settings_service.to_settings_response(record)


@router.put("/api-key", response_model=SettingsResponse)
def update_api_key(
    payload: ApiKeyUpdateRequest,
    db: Session = Depends(get_db),
):
    try:
        record = settings_service.update_api_key(db, payload.api_key)
    except ValueError as error:
        raise HTTPException(422, str(error))
    return settings_service.to_settings_response(record)


@router.delete("/api-key", response_model=SettingsResponse)
def clear_api_key(db: Session = Depends(get_db)):
    record = settings_service.clear_api_key(db)
    return settings_service.to_settings_response(record)
