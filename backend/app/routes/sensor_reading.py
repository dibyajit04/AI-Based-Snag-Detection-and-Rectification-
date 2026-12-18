from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.device import Device
from app.models.parameter import Parameter
from app.models.sensor_reading import SensorReading
from app.schemas.sensor_reading import (
    SensorReadingCreate,
    SensorReadingResponse
)
from app.services.auth_dependencies import require_permission


router = APIRouter(
    prefix="/sensor-readings",
    tags=["Sensor Readings"]
)


# ---------------- CREATE SENSOR READING ---------------- 

@router.post("/", response_model=SensorReadingResponse)
def create_sensor_reading(
    reading: SensorReadingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("upload_files"))
):
    device = db.query(Device).filter(
        Device.id == reading.device_id
    ).first()

    if not device:
        raise HTTPException(
            status_code=404,
            detail="Device not found"
        )

    parameter = db.query(Parameter).filter(
        Parameter.id == reading.parameter_id
    ).first()

    if not parameter:
        raise HTTPException(
            status_code=404,
            detail="Parameter not found"
        )

    if parameter.device_id != reading.device_id:
        raise HTTPException(
            status_code=400,
            detail="Parameter does not belong to this device"
        )

    if reading.value is None and reading.text_value is None:
        raise HTTPException(
            status_code=400,
            detail="Provide either a numeric value or a text value"
        )

    new_reading = SensorReading(**reading.model_dump())

    db.add(new_reading)
    db.commit()
    db.refresh(new_reading)

    return new_reading


# ---------------- VIEW ALL SENSOR READINGS ----------------

@router.get("/", response_model=list[SensorReadingResponse])
def get_sensor_readings(
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("view_extracted_data"))
):
    return db.query(SensorReading).order_by(
        SensorReading.recorded_at.desc()
    ).all()


# ---------------- VIEW SINGLE SENSOR READING ----------------

@router.get("/{reading_id}", response_model=SensorReadingResponse)
def get_sensor_reading(
    reading_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("view_extracted_data"))
):
    reading = db.query(SensorReading).filter(
        SensorReading.id == reading_id
    ).first()

    if not reading:
        raise HTTPException(
            status_code=404,
            detail="Sensor reading not found"
        )

    return reading
