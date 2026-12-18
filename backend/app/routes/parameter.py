from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.parameter import Parameter
from app.models.device import Device
from app.schemas.parameter import ParameterCreate, ParameterResponse
from app.services.auth_dependencies import require_permission


router = APIRouter(
    prefix="/parameters",
    tags=["Parameters"]
)


# ---------------- CREATE PARAMETER ----------------

@router.post("/", response_model=ParameterResponse)
def create_parameter(
    parameter: ParameterCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("system_settings"))
):
    device = db.query(Device).filter(
        Device.id == parameter.device_id
    ).first()

    if not device:
        raise HTTPException(
            status_code=404,
            detail="Device not found"
        )

    existing_parameter = db.query(Parameter).filter(
        Parameter.device_id == parameter.device_id,
        Parameter.parameter_name == parameter.parameter_name
    ).first()

    if existing_parameter:
        raise HTTPException(
            status_code=400,
            detail="This parameter already exists for this device"
        )

    new_parameter = Parameter(**parameter.model_dump())

    db.add(new_parameter)
    db.commit()
    db.refresh(new_parameter)

    return new_parameter


# ---------------- VIEW ALL PARAMETERS ----------------

@router.get("/", response_model=list[ParameterResponse])
def get_parameters(
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("view_equipment_status"))
):
    return db.query(Parameter).all()


# ---------------- VIEW SINGLE PARAMETER ----------------

@router.get("/{parameter_id}", response_model=ParameterResponse)
def get_parameter(
    parameter_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("view_equipment_status"))
):
    parameter = db.query(Parameter).filter(
        Parameter.id == parameter_id
    ).first()

    if not parameter:
        raise HTTPException(
            status_code=404,
            detail="Parameter not found"
        )

    return parameter
