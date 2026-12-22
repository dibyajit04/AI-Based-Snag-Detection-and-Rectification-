from sqlalchemy.orm import Session

from app.models.device import Device
from app.models.parameter import Parameter
from app.models.sensor_reading import SensorReading
from app.hardware.schemas import SensorPacket


def persist_sensor_packet(
    db: Session,
    packet: SensorPacket,
) -> list[SensorReading]:
    """
    Validate and store all readings from one hardware packet.

    All readings are saved in a single transaction.
    If validation or persistence fails, nothing from the packet
    is committed.
    """

    try:
        # 1. Verify that the device exists and is active.
        device = (
            db.query(Device)
            .filter(Device.id == packet.device_id)
            .first()
        )

        if device is None:
            raise ValueError(
                f"Device {packet.device_id} does not exist"
            )

        if not device.is_active:
            raise ValueError(
                f"Device {packet.device_id} is inactive"
            )

        # 2. Load active parameters belonging to this device.
        parameters = (
            db.query(Parameter)
            .filter(
                Parameter.device_id == packet.device_id,
                Parameter.is_active.is_(True),
            )
            .all()
        )

        # Match parameter names without case sensitivity.
        parameter_map = {
            parameter.parameter_name.strip().casefold(): parameter
            for parameter in parameters
        }

        # 3. Validate all incoming parameter names before saving.
        matched_readings = []
        seen_names = set()

        for name, incoming_value in packet.sensor_data.items():
            normalized_name = name.strip().casefold()

            if not normalized_name:
                raise ValueError("Parameter name cannot be empty")

            if normalized_name in seen_names:
                raise ValueError(
                    f"Duplicate parameter name: {name}"
                )

            seen_names.add(normalized_name)

            parameter = parameter_map.get(normalized_name)

            if parameter is None:
                raise ValueError(
                    f"Active parameter '{name}' is not registered "
                    f"for device {packet.device_id}"
                )

            # Boolean values are stored as text to avoid treating
            # True/False as numeric 1/0.
            if isinstance(incoming_value, bool):
                numeric_value = None
                text_value = str(incoming_value).lower()

            elif isinstance(incoming_value, (int, float)):
                numeric_value = float(incoming_value)
                text_value = None

            elif isinstance(incoming_value, str):
                numeric_value = None
                text_value = incoming_value

            else:
                raise ValueError(
                    f"Unsupported value type for parameter '{name}'"
                )

            matched_readings.append(
                SensorReading(
                    device_id=packet.device_id,
                    parameter_id=parameter.id,
                    value=numeric_value,
                    text_value=text_value,
                    recorded_at=packet.recorded_at,
                    additional_data={
                        "source": "hardware",
                        "interface": packet.interface,
                        "connection_id": packet.connection_id,
                        "packet_metadata": packet.metadata,
                    },
                )
            )

        # 4. Save the complete packet in one transaction.
        db.add_all(matched_readings)
        db.flush()

        db.commit()

        for reading in matched_readings:
            db.refresh(reading)

        return matched_readings

    except Exception:
        db.rollback()
        raise
