import json
import logging
import threading
from datetime import datetime, timezone

from app.hardware.manager import hardware_manager
from app.hardware.schemas import SensorPacket
from app.hardware.serial_reader import WindowsSerialReader

logger = logging.getLogger(__name__)


class SerialConnectionService:
    def __init__(self):
        self._readers: dict[str, WindowsSerialReader] = {}
        self._lock = threading.RLock()

    def start(self, connection_id: str):
        device = hardware_manager.registry.get(connection_id)

        if device is None:
            raise ValueError("Hardware connection is not registered")

        if device.interface != "USB":
            raise ValueError("This connection is not a USB connection")

        config = device.connection_config
        port = str(config.get("port", "COM3")).upper()
        baud_rate = int(config.get("baud_rate", 9600))

        with self._lock:
            if connection_id in self._readers:
                raise ValueError("Serial connection is already running")

            def handle_message(message: str):
                try:
                    payload = json.loads(message)

                    if not isinstance(payload, dict):
                        raise ValueError("Expected a JSON object")

                    counter = payload.get("counter")

                    # Ignore the initial online message and malformed values.
                    if isinstance(counter, bool) or not isinstance(
                        counter, (int, float)
                    ):
                        logger.debug("Ignoring non-counter message: %s", message)
                        return

                    if payload.get("status") != "receiving":
                        return

                    packet = SensorPacket(
                        connection_id=connection_id,
                        device_id=device.device_id,
                        interface="USB",
                        sensor_data={
                            "Arduino Communication Counter": counter
                        },
                        recorded_at=datetime.now(timezone.utc),
                        metadata={
                            "source": "arduino_usb",
                            "board": payload.get("device"),
                            "status": payload.get("status"),
                            "port": port,
                            "baud_rate": baud_rate,
                            "original_message": payload,
                        },
                    )

                    hardware_manager.receive_packet(packet)

                except Exception:
                    logger.exception(
                        "Failed to process Arduino message: %s",
                        message,
                    )

            reader = WindowsSerialReader(
                port=port,
                baud_rate=baud_rate,
                on_message=handle_message,
            )

            reader.start()
            self._readers[connection_id] = reader

            hardware_manager.mark_connected(connection_id)

        return {
            "message": "USB serial reader started",
            "connection_id": connection_id,
            "port": port,
            "baud_rate": baud_rate,
        }

    def stop(self, connection_id: str):
        with self._lock:
            reader = self._readers.pop(connection_id, None)

        if reader is None:
            raise ValueError("Serial connection is not running")

        reader.stop()
        hardware_manager.mark_disconnected(connection_id)

        return {
            "message": "USB serial reader stopped",
            "connection_id": connection_id,
        }

    def is_running(self, connection_id: str) -> bool:
        with self._lock:
            reader = self._readers.get(connection_id)
            return reader is not None


serial_connection_service = SerialConnectionService()
