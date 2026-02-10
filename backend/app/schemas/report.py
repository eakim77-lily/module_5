from datetime import datetime
from pydantic import BaseModel
from typing import Optional

from app.models.report import ReportType, ReportFormat


class ReportCreate(BaseModel):
    title: str
    report_type: ReportType
    format: ReportFormat
    date_from: datetime
    date_to: datetime
    device_types: Optional[list[str]] = None


class ReportResponse(BaseModel):
    id: int
    title: str
    report_type: ReportType
    format: ReportFormat
    date_from: datetime
    date_to: datetime
    device_types: Optional[str]
    file_path: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
