from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from datetime import datetime

from app.database import Base


class AlertRule(Base):
    __tablename__ = "alert_rules"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    device_type = Column(String(50), nullable=False)  # FIREWALL, IPS, ANTI_DDOS, WIPS
    metric_field = Column(String(100), nullable=False)  # e.g., current_rate, session_count
    operator = Column(String(10), nullable=False)  # gt, gte, lt, lte, eq
    threshold_value = Column(Float, nullable=False)
    severity = Column(String(20), nullable=False)  # critical, high, medium, low
    window_seconds = Column(Integer, default=60)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    rule_id = Column(Integer, ForeignKey("alert_rules.id"), nullable=False)
    device_id = Column(Integer, ForeignKey("devices.id"), nullable=False)
    message = Column(String(500), nullable=False)
    current_value = Column(Float)
    threshold_value = Column(Float)
    is_acknowledged = Column(Boolean, default=False)
    triggered_at = Column(DateTime, default=datetime.utcnow)
