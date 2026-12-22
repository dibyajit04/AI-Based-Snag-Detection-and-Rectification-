import json

from app.hardware.schemas import SensorPacket


def parse_sensor_message(raw_message: str | bytes) -> SensorPacket:
    """
    Parse one JSON sensor message received from a hardware adapter.
    """

    try:
        if isinstance(raw_message, bytes):
            raw_message = raw_message.decode("utf-8")

        payload = json.loads(raw_message)

        if not isinstance(payload, dict):
            raise ValueError("Sensor message must be a JSON object")

        return SensorPacket.model_validate(payload)

    except UnicodeDecodeError as exc:
        raise ValueError("Sensor message is not valid UTF-8") from exc

    except json.JSONDecodeError as exc:
        raise ValueError("Sensor message contains invalid JSON") from exc

    except Exception as exc:
        raise ValueError(f"Invalid sensor message: {exc}") from exc
