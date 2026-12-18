from sqlalchemy import (
    Column,
    Integer,
    Float,
    String,
    Boolean,
    ForeignKey,
    DateTime,
    JSON
)
from sqlalchemy.sql import func

from app.database.connection import Base


class FaultAlert(Base):
    __tablename__ = "fault_alerts"

    id = Column(Integer, primary_key=True, index=True)

    device_id = Column(
        Integer,
        ForeignKey("devices.id"),
        nullable=False
    )

    parameter_id = Column(
        Integer,
        ForeignKey("parameters.id"),
        nullable=False
    )

    reading_id = Column(
        Integer,
        ForeignKey("sensor_readings.id"),
        nullable=True
    )

    detected_value = Column(Float, nullable=True)

    threshold_details = Column(JSON, nullable=True)

    severity = Column(String(30), nullable=False)

    message = Column(String(500), nullable=False)

    is_resolved = Column(Boolean, default=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
