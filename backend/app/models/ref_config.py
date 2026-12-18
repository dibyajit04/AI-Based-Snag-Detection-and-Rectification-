from sqlalchemy import (
    Column,
    Integer,
    Float,
    String,
    Boolean,
    ForeignKey,
    DateTime
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func

from app.database.connection import Base


class ReferenceConfiguration(Base):
    __tablename__ = "reference_configurations"

    id = Column(Integer, primary_key=True, index=True)

    parameter_id = Column(
        Integer,
        ForeignKey("parameters.id"),
        nullable=False
    )

    reference_value = Column(Float, nullable=True)

    min_value = Column(Float, nullable=True)
    max_value = Column(Float, nullable=True)

    warning_min = Column(Float, nullable=True)
    warning_max = Column(Float, nullable=True)

    critical_min = Column(Float, nullable=True)
    critical_max = Column(Float, nullable=True)

    configuration_metadata = Column(JSONB, nullable=True)

    description = Column(String(255), nullable=True)

    is_active = Column(Boolean, default=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
