import asyncio
import random
from datetime import datetime, timezone

from app.hardware.schemas import SensorPacket


async def generate_sensor_stream(
    connection_id: str,
    device_id: int,
    interval_seconds: float = 1.0,
):
    if interval_seconds <= 0:
        raise ValueError("Interval must be greater than zero")

    while True:
        packet = SensorPacket(
            connection_id=connection_id,
            device_id=device_id,
            interface="SIMULATOR",
            sensor_data={
                "temperature": round(random.uniform(35, 55), 2),
                "pressure": round(random.uniform(95, 110), 2),
                "vibration": round(random.uniform(0.1, 1.5), 3),
                "rotational_speed": random.randint(1000, 1800),
            },
            recorded_at=datetime.now(timezone.utc),
            metadata={"source": "offline_simulator"},
        )

        yield packet
        await asyncio.sleep(interval_seconds)
