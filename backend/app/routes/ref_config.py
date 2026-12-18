from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.parameter import Parameter
from app.models.ref_config import ReferenceConfiguration
from app.schemas.ref_config import (
    ReferenceConfigurationCreate,
    ReferenceConfigurationResponse
)
from app.services.auth_dependencies import require_permission


router = APIRouter(
    prefix="/reference-configurations",
    tags=["Reference Configurations"]
)


# ---------------- CREATE REFERENCE CONFIGURATION ----------------

@router.post("/", response_model=ReferenceConfigurationResponse)
def create_reference_configuration(
    config: ReferenceConfigurationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("system_settings"))
):
    parameter = db.query(Parameter).filter(
        Parameter.id == config.parameter_id
    ).first()

    if not parameter:
        raise HTTPException(
            status_code=404,
            detail="Parameter not found"
        )

    existing = db.query(ReferenceConfiguration).filter(
        ReferenceConfiguration.parameter_id == config.parameter_id,
        ReferenceConfiguration.is_active == True
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="An active configuration already exists for this parameter"
        )

    if (
        config.min_value is not None
        and config.max_value is not None
        and config.min_value > config.max_value
    ):
        raise HTTPException(
            status_code=400,
            detail="Minimum value cannot exceed maximum value"
        )

    new_config = ReferenceConfiguration(**config.model_dump())

    db.add(new_config)
    db.commit()
    db.refresh(new_config)

    return new_config


# ---------------- VIEW ALL CONFIGURATIONS ----------------

@router.get("/", response_model=list[ReferenceConfigurationResponse])
def get_reference_configurations(
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("view_equipment_status"))
):
    return db.query(ReferenceConfiguration).all()


# ---------------- VIEW SINGLE CONFIGURATION ----------------

@router.get("/{config_id}", response_model=ReferenceConfigurationResponse)
def get_reference_configuration(
    config_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("view_equipment_status"))
):
    config = db.query(ReferenceConfiguration).filter(
        ReferenceConfiguration.id == config_id
    ).first()

    if not config:
        raise HTTPException(
            status_code=404,
            detail="Reference configuration not found"
        )

    return config


# ---------------- UPDATE CONFIGURATION ----------------

@router.put("/{config_id}", response_model=ReferenceConfigurationResponse)
def update_reference_configuration(
    config_id: int,
    updated_config: ReferenceConfigurationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("system_settings"))
):
    config = db.query(ReferenceConfiguration).filter(
        ReferenceConfiguration.id == config_id
    ).first()

    if not config:
        raise HTTPException(
            status_code=404,
            detail="Reference configuration not found"
        )

    parameter = db.query(Parameter).filter(
        Parameter.id == updated_config.parameter_id
    ).first()

    if not parameter:
        raise HTTPException(
            status_code=404,
            detail="Parameter not found"
        )

    if (
        updated_config.min_value is not None
        and updated_config.max_value is not None
        and updated_config.min_value > updated_config.max_value
    ):
        raise HTTPException(
            status_code=400,
            detail="Minimum value cannot exceed maximum value"
        )

    if updated_config.is_active:
        existing = db.query(ReferenceConfiguration).filter(
            ReferenceConfiguration.parameter_id == updated_config.parameter_id,
            ReferenceConfiguration.is_active == True,
            ReferenceConfiguration.id != config_id
        ).first()

        if existing:
            raise HTTPException(
                status_code=400,
                detail="Another active configuration already exists for this parameter"
            )

    for key, value in updated_config.model_dump().items():
        setattr(config, key, value)

    db.commit()
    db.refresh(config)

    return config


# ---------------- DEACTIVATE CONFIGURATION ----------------

@router.delete("/{config_id}")
def deactivate_reference_configuration(
    config_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("system_settings"))
):
    config = db.query(ReferenceConfiguration).filter(
        ReferenceConfiguration.id == config_id
    ).first()

    if not config:
        raise HTTPException(
            status_code=404,
            detail="Reference configuration not found"
        )

    if not config.is_active:
        raise HTTPException(
            status_code=400,
            detail="Reference configuration is already inactive"
        )

    config.is_active = False

    db.commit()
    db.refresh(config)

    return {
        "message": "Reference configuration deactivated successfully",
        "id": config.id,
        "is_active": config.is_active
    }
