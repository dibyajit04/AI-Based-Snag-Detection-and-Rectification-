
from collections.abc import Callable

from app.hardware.device_registry import DeviceRegistry
from app.hardware.schemas import HardwareDevice, SensorPacket


class HardwareManager:
    def __init__(self):
        self.registry = DeviceRegistry()
        self._packet_handler: Callable[[SensorPacket], None] | None = None

    def set_packet_handler(
        self,
        handler: Callable[[SensorPacket], None],
    ):
        self._packet_handler = handler

    def register_device(self, device: HardwareDevice):
        return self.registry.register(device)

    def mark_connected(self, connection_id: str):
        return self.registry.update_status(
            connection_id=connection_id,
            connected=True,
            status="connected",
        )

    def mark_disconnected(
        self,
        connection_id: str,
        error: str | None = None,
    ):
        return self.registry.update_status(
            connection_id=connection_id,
            connected=False,
            status="error" if error else "disconnected",
            error=error,
        )

    def receive_packet(self, packet: SensorPacket) -> SensorPacket:
        device = self.registry.get(packet.connection_id)

        if device is None:
            raise ValueError("Unregistered hardware connection")

        if device.device_id != packet.device_id:
            raise ValueError("Device ID does not match registered connection")

        if device.interface != packet.interface:
            raise ValueError("Interface does not match registered connection")

        if not packet.sensor_data:
            raise ValueError("Sensor data cannot be empty")

        if self._packet_handler is not None:
            self._packet_handler(packet)

        self.registry.update_status(
            connection_id=packet.connection_id,
            connected=True,
            status="receiving",
        )

        return packet

    def get_devices(self):
        return self.registry.list_devices()

    def get_statuses(self):
        return self.registry.list_statuses()


# Shared manager instance for the application.
hardware_manager = HardwareManager()
