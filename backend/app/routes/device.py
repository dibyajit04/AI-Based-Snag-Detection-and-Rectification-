from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.device import Device
from app.schemas.device import DeviceCreate, DeviceResponse
from app.services.auth_dependencies import require_permission


router = APIRouter(
    prefix="/devices",
    tags=["Devices"]
)


# ---------------- ADD DEVICE ----------------

@router.post(
    "/",
    response_model=DeviceResponse,
    status_code=status.HTTP_201_CREATED
)
def add_device(
    device: DeviceCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("system_settings"))
):
    new_device = Device(
        device_name=device.device_name,
        device_type=device.device_type,
        description=device.description,
        location=device.location,
        is_active=device.is_active
    )

    db.add(new_device)
    db.commit()
    db.refresh(new_device)

    return new_device


# ---------------- VIEW ALL DEVICES ----------------

@router.get(
    "/",
    response_model=list[DeviceResponse]
)
def get_all_devices(
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("view_devices"))
):
    devices = db.query(Device).all()

    return devices


# ---------------- VIEW SINGLE DEVICE ----------------

@router.get(
    "/{device_id}",
    response_model=DeviceResponse
)
def get_device(
    device_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("view_devices"))
):
    device = db.query(Device).filter(
        Device.id == device_id
    ).first()

    if not device:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device not found"
        )

    return device


# ---------------- UPDATE DEVICE ----------------

@router.put(
    "/{device_id}",
    response_model=DeviceResponse
)
def update_device(
    device_id: int,
    updated_data: DeviceCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("system_settings"))
):
    device = db.query(Device).filter(
        Device.id == device_id
    ).first()

    if not device:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device not found"
        )

    device.device_name = updated_data.device_name
    device.device_type = updated_data.device_type
    device.description = updated_data.description
    device.location = updated_data.location
    device.is_active = updated_data.is_active

    db.commit()
    db.refresh(device)

    return device


# ---------------- DELETE DEVICE ----------------

@router.delete("/{device_id}")
def delete_device(
    device_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("system_settings"))
):
    device = db.query(Device).filter(
        Device.id == device_id
    ).first()

    if not device:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device not found"
        )

    db.delete(device)
    db.commit()

    return {
        "message": "Device deleted successfully",
        "device_id": device_id
    }
