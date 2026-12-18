from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class ReferenceConfigurationCreate(BaseModel):
    parameter_id: int

    reference_value: float | None = None

    min_value: float | None = None
    max_value: float | None = None

    warning_min: float | None = None
    warning_max: float | None = None

    critical_min: float | None = None
    critical_max: float | None = None

    configuration_metadata: dict[str, Any] | None = None

    description: str | None = None

    is_active: bool = True


class ReferenceConfigurationResponse(BaseModel):
    id: int
    parameter_id: int

    reference_value: float | None = None

    min_value: float | None = None
    max_value: float | None = None

    warning_min: float | None = None
    warning_max: float | None = None

    critical_min: float | None = None
    critical_max: float | None = None

    configuration_metadata: dict[str, Any] | None = None

    description: str | None = None
    is_active: bool

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
