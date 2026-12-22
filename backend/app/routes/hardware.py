from app.hardware.serial_service import serial_connection_service
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.device import Device
from app.hardware.manager import hardware_manager
from app.hardware.schemas import HardwareDevice
from app.services.auth_dependencies import require_permission

router = APIRouter(
    prefix="/hardware",
    tags=["Hardware Management"]
)


@router.post("/connections", status_code=status.HTTP_201_CREATED)
def register_hardware_connection(
    hardware: HardwareDevice,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("system_settings"))
):
    device = db.query(Device).filter(
        Device.id == hardware.device_id
    ).first()

    if not device:
        raise HTTPException(
            status_code=404,
            detail="Application device not found"
        )

    if not device.is_active:
        raise HTTPException(
            status_code=400,
            detail="Cannot connect to an inactive device"
        )

    try:
        registered = hardware_manager.register_device(hardware)

        return {
            "message": "Hardware connection registered successfully",
            "connection": registered.model_dump()
        }

    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc))


@router.get("/connections")
def list_hardware_connections(
    current_user=Depends(require_permission("view_devices"))
):
    devices = hardware_manager.get_devices()

    return {
        "total": len(devices),
        "connections": [d.model_dump() for d in devices]
    }


@router.get("/status")
def get_hardware_status(
    current_user=Depends(require_permission("view_devices"))
):
    statuses = hardware_manager.get_statuses()

    return {
        "total": len(statuses),
        "statuses": [s.model_dump() for s in statuses]
    }


@router.delete("/connections/{connection_id}")
def unregister_hardware_connection(
    connection_id: str,
    current_user=Depends(require_permission("system_settings"))
):
    removed = hardware_manager.registry.unregister(connection_id)

    if not removed:
        raise HTTPException(
            status_code=404,
            detail="Hardware connection not found"
        )

    return {
        "message": "Hardware connection unregistered successfully",
        "connection_id": connection_id
    }

@router.post("/connections/{connection_id}/start")
def start_hardware_connection(
    connection_id: str,
    current_user=Depends(require_permission("system_settings"))
):
    try:
        return serial_connection_service.start(connection_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to start hardware connection: {exc}"
        )


@router.post("/connections/{connection_id}/stop")
def stop_hardware_connection(
    connection_id: str,
    current_user=Depends(require_permission("system_settings"))
):
    try:
        return serial_connection_service.stop(connection_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/connections/{connection_id}/serial-status")
def get_serial_connection_status(
    connection_id: str,
    current_user=Depends(require_permission("view_devices"))
):
    device = hardware_manager.registry.get(connection_id)

    if device is None:
        raise HTTPException(status_code=404, detail="Connection not found")

    return {
        "connection_id": connection_id,
        "running": serial_connection_service.is_running(connection_id),
        "status": hardware_manager.registry.get_status(connection_id).model_dump()
    }
