from app.routes.hardware import router as hardware_router
from app.hardware.manager import hardware_manager
from app.hardware.packet_processor import process_sensor_packet
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from app.database.connection import Base, engine
from app.models import (
    Device,
    Parameter,
    SensorReading,
    ReferenceConfiguration,
    Role,
    Permission,
    RolePermission,
    User,
    AuthSession,
    PasswordResetRequest
)

from app.routes.device import router as device_router
from app.routes.parameter import router as parameter_router
from app.routes.sensor_reading import router as sensor_reading_router
from app.routes.auth import router as auth_router
from app.routes.admin import router as admin_router
from app.routes.ref_config import (
    router as reference_configuration_router
)

app = FastAPI(
    title="AI Fault Detection System",
    description="Offline Equipment Monitoring and Fault Detection API",
    version="1.0.0"
)

hardware_manager.set_packet_handler(process_sensor_packet)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(device_router)
app.include_router(parameter_router)
app.include_router(sensor_reading_router)
app.include_router(reference_configuration_router)
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(hardware_router)

@app.get("/")
def root():
    return {
        "message": "AI Fault Detection System API is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }

