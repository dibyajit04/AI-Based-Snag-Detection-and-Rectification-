from app.database.connection import SessionLocal
from app.hardware.schemas import SensorPacket
from app.services.hardware_ingestion_service import persist_sensor_packet


def process_sensor_packet(packet: SensorPacket) -> None:
    """
    Process one validated hardware packet and persist its readings.

    A separate database session is created for every packet.
    """

    db = SessionLocal()

    try:
        saved_readings = persist_sensor_packet(
            db=db,
            packet=packet,
        )

        print(
            f"[HARDWARE] Saved {len(saved_readings)} reading(s) "
            f"for device {packet.device_id} "
            f"through {packet.interface}"
        )

    except Exception as exc:
        print(
            f"[HARDWARE ERROR] Device {packet.device_id}: {exc}"
        )
        raise

    finally:
        db.close()
