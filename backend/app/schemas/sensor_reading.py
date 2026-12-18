from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class SensorReadingCreate(BaseModel):
    device_id: int
    parameter_id: int
    value: float | None = None
    text_value: str | None = None
    additional_data: dict[str, Any] | None = None
    recorded_at: datetime


class SensorReadingResponse(BaseModel):
    id: int
    device_id: int
    parameter_id: int
    value: float | None = None
    text_value: str | None = None
    additional_data: dict[str, Any] | None = None
    recorded_at: datetime
    received_at: datetime

    model_config = ConfigDict(from_attributes=True)
