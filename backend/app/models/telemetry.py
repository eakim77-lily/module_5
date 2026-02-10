import enum
from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, ForeignKey, Text
from datetime import datetime

from app.database import Base


class EventType(enum.Enum):
    TRAFFIC = "TRAFFIC"
    THREAT = "THREAT"
    DOS_PROTECTION = "DOS_PROTECTION"
    WILDFIRE = "WILDFIRE"
    URL_FILTERING = "URL_FILTERING"


class TelemetryEvent(Base):
    __tablename__ = "telemetry_events"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(Integer, ForeignKey("devices.id"), nullable=False)
    event_type = Column(Enum(EventType), nullable=False)
    severity = Column(String(20), nullable=False)  # critical, high, medium, low, info
    source_ip = Column(String(45))
    dest_ip = Column(String(45))
    source_port = Column(Integer)
    dest_port = Column(Integer)
    protocol = Column(String(20))
    action = Column(String(50))  # allow, deny, drop, alert, block
    threat_name = Column(String(200))
    attack_type = Column(String(100))
    bytes_total = Column(Float)
    packets_total = Column(Integer)
    session_count = Column(Integer)
    current_rate = Column(Float)
    threshold_value = Column(Float)
    max_rate = Column(Float)
    elapsed = Column(Float)
    payload = Column(Text)  # JSON string
    cpu_usage = Column(Float)        # CPU 사용률 (%)
    memory_usage = Column(Float)     # 메모리 사용률 (%)
    disk_usage = Column(Float)       # 디스크 사용률 (%)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)
