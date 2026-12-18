from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class ParameterCreate(BaseModel):
    device_id: int
    parameter_name: str
    parameter_type: str
    unit: str | None = None
    description: str | None = None
    parameter_metadata: dict[str, Any] | None = None
    is_active: bool = True


class ParameterResponse(BaseModel):
    id: int
    device_id: int
    parameter_name: str
    parameter_type: str
    unit: str | None = None
    description: str | None = None
    parameter_metadata: dict[str, Any] | None = None
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
