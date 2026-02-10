from datetime import datetime
from pydantic import BaseModel
from typing import Optional


class AlertRuleCreate(BaseModel):
    name: str
    device_type: str
    metric_field: str
    operator: str
    threshold_value: float
    severity: str
    window_seconds: int = 60
    is_active: bool = True


class AlertRuleUpdate(BaseModel):
    name: Optional[str] = None
    device_type: Optional[str] = None
    metric_field: Optional[str] = None
    operator: Optional[str] = None
    threshold_value: Optional[float] = None
    severity: Optional[str] = None
    window_seconds: Optional[int] = None
    is_active: Optional[bool] = None


class AlertRuleResponse(BaseModel):
    id: int
    name: str
    device_type: str
    metric_field: str
    operator: str
    threshold_value: float
    severity: str
    window_seconds: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class AlertResponse(BaseModel):
    id: int
    rule_id: int
    device_id: int
    message: str
    current_value: Optional[float]
    threshold_value: Optional[float]
    is_acknowledged: bool
    triggered_at: datetime
    rule_name: Optional[str] = None
    device_name: Optional[str] = None

    class Config:
        from_attributes = True
