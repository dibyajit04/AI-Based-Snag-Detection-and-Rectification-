from datetime import datetime
from pydantic import BaseModel, ConfigDict


class DeviceCreate(BaseModel):
    device_name: str
    device_type: str
    description: str | None = None
    location: str | None = None
    is_active: bool = True


class DeviceResponse(BaseModel):
    id: int
    device_name: str
    device_type: str
    description: str | None = None
    location: str | None = None
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
