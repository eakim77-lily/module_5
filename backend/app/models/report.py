import enum
from sqlalchemy import Column, Integer, String, DateTime, Enum
from datetime import datetime

from app.database import Base


class ReportType(enum.Enum):
    DAILY = "DAILY"
    WEEKLY = "WEEKLY"
    MONTHLY = "MONTHLY"
    CUSTOM = "CUSTOM"


class ReportFormat(enum.Enum):
    PDF = "PDF"
    EXCEL = "EXCEL"


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    report_type = Column(Enum(ReportType), nullable=False)
    format = Column(Enum(ReportFormat), nullable=False)
    date_from = Column(DateTime, nullable=False)
    date_to = Column(DateTime, nullable=False)
    device_types = Column(String(200))  # comma-separated
    file_path = Column(String(500))
    status = Column(String(50), default="PENDING")  # PENDING, GENERATING, COMPLETED, FAILED
    created_at = Column(DateTime, default=datetime.utcnow)
