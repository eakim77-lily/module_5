from datetime import datetime
from pydantic import BaseModel

from app.models.device import DeviceType, DeviceStatus


class DeviceCreate(BaseModel):
    name: str
    ip_address: str
    device_type: DeviceType
    status: DeviceStatus = DeviceStatus.ACTIVE
    description: str | None = None


class DeviceUpdate(BaseModel):
    name: str | None = None
    ip_address: str | None = None
    device_type: DeviceType | None = None
    status: DeviceStatus | None = None
    description: str | None = None


class DeviceResponse(BaseModel):
    id: int
    name: str
    ip_address: str
    device_type: DeviceType
    status: DeviceStatus
    description: str | None
    created_at: datetime
    updated_at: datetime | None

    class Config:
        from_attributes = True
