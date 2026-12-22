from datetime import datetime, timezone
from typing import Any, Literal

from pydantic import BaseModel, Field, ConfigDict


HardwareInterface = Literal[
    "USB",
    "ETHERNET",
    "WIFI",
    "BLUETOOTH",
    "AUDIO",
    "SIMULATOR",
]


class HardwareDevice(BaseModel):
    model_config = ConfigDict(extra="forbid")

    connection_id: str = Field(min_length=1, max_length=100)
    device_id: int = Field(gt=0)
    interface: HardwareInterface
    display_name: str = Field(min_length=1, max_length=150)
    connection_config: dict[str, Any] = Field(default_factory=dict)


class SensorPacket(BaseModel):
    model_config = ConfigDict(extra="forbid")

    connection_id: str
    device_id: int = Field(gt=0)
    interface: HardwareInterface

    # Keys should correspond to registered parameter names.
    sensor_data: dict[str, float | int | str | bool]

    recorded_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    metadata: dict[str, Any] = Field(default_factory=dict)


class ConnectionStatus(BaseModel):
    connection_id: str
    device_id: int
    interface: HardwareInterface
    display_name: str
    connected: bool
    status: str
    last_seen: datetime | None = None
    error: str | None = None
