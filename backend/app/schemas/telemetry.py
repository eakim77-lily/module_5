from datetime import datetime
from pydantic import BaseModel
from typing import Optional

from app.models.telemetry import EventType


class TelemetryEventCreate(BaseModel):
    device_id: int
    event_type: EventType
    severity: str
    source_ip: Optional[str] = None
    dest_ip: Optional[str] = None
    source_port: Optional[int] = None
    dest_port: Optional[int] = None
    protocol: Optional[str] = None
    action: Optional[str] = None
    threat_name: Optional[str] = None
    attack_type: Optional[str] = None
    bytes_total: Optional[float] = None
    packets_total: Optional[int] = None
    session_count: Optional[int] = None
    current_rate: Optional[float] = None
    threshold_value: Optional[float] = None
    max_rate: Optional[float] = None
    elapsed: Optional[float] = None
    payload: Optional[str] = None
    cpu_usage: Optional[float] = None
    memory_usage: Optional[float] = None
    disk_usage: Optional[float] = None


class TelemetryEventResponse(BaseModel):
    id: int
    device_id: int
    event_type: EventType
    severity: str
    source_ip: Optional[str]
    dest_ip: Optional[str]
    source_port: Optional[int]
    dest_port: Optional[int]
    protocol: Optional[str]
    action: Optional[str]
    threat_name: Optional[str]
    attack_type: Optional[str]
    bytes_total: Optional[float]
    packets_total: Optional[int]
    session_count: Optional[int]
    current_rate: Optional[float]
    threshold_value: Optional[float]
    max_rate: Optional[float]
    elapsed: Optional[float]
    payload: Optional[str]
    cpu_usage: Optional[float]
    memory_usage: Optional[float]
    disk_usage: Optional[float]
    timestamp: datetime

    class Config:
        from_attributes = True


class TelemetryBatchCreate(BaseModel):
    events: list[TelemetryEventCreate]
