
from threading import RLock
from datetime import datetime, timezone

from app.hardware.schemas import HardwareDevice, ConnectionStatus


class DeviceRegistry:
    def __init__(self):
        self._devices: dict[str, HardwareDevice] = {}
        self._statuses: dict[str, ConnectionStatus] = {}
        self._lock = RLock()

    def register(self, device: HardwareDevice) -> HardwareDevice:
        with self._lock:
            if device.connection_id in self._devices:
                raise ValueError(
                    f"Connection already registered: {device.connection_id}"
                )

            self._devices[device.connection_id] = device

            self._statuses[device.connection_id] = ConnectionStatus(
                connection_id=device.connection_id,
                device_id=device.device_id,
                interface=device.interface,
                display_name=device.display_name,
                connected=False,
                status="registered",
            )

            return device

    def get(self, connection_id: str) -> HardwareDevice | None:
        with self._lock:
            return self._devices.get(connection_id)

    def update_status(
        self,
        connection_id: str,
        connected: bool,
        status: str,
        error: str | None = None,
    ) -> ConnectionStatus:
        with self._lock:
            device = self._devices.get(connection_id)

            if device is None:
                raise KeyError(f"Unknown connection: {connection_id}")

            result = ConnectionStatus(
                connection_id=connection_id,
                device_id=device.device_id,
                interface=device.interface,
                display_name=device.display_name,
                connected=connected,
                status=status,
                last_seen=(
                    datetime.now(timezone.utc) if connected else None
                ),
                error=error,
            )

            self._statuses[connection_id] = result
            return result

    def get_status(self, connection_id: str):
        with self._lock:
            return self._statuses.get(connection_id)

    def list_devices(self) -> list[HardwareDevice]:
        with self._lock:
            return list(self._devices.values())

    def list_statuses(self) -> list[ConnectionStatus]:
        with self._lock:
            return list(self._statuses.values())

    def unregister(self, connection_id: str) -> bool:
        with self._lock:
            if connection_id not in self._devices:
                return False

            del self._devices[connection_id]
            self._statuses.pop(connection_id, None)
            return True
