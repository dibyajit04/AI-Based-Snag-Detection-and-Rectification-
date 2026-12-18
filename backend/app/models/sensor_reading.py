from sqlalchemy import (
    Column,
    Integer,
    Float,
    String,
    ForeignKey,
    DateTime,
    JSON
)
from sqlalchemy.sql import func

from app.database.connection import Base


class SensorReading(Base):
    __tablename__ = "sensor_readings"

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

    value = Column(Float, nullable=True)

    text_value = Column(String(255), nullable=True)

    additional_data = Column(JSON, nullable=True)

    recorded_at = Column(
        DateTime(timezone=True),
        nullable=False
    )

    received_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
