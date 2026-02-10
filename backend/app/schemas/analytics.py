from pydantic import BaseModel
from typing import Optional


class ThreatSummary(BaseModel):
    total_events: int
    critical_count: int
    high_count: int
    medium_count: int
    low_count: int
    top_attack_type: Optional[str]
    period: str


class TopSourceEntry(BaseModel):
    source_ip: str
    count: int
    last_seen: str


class TopTargetEntry(BaseModel):
    dest_ip: str
    count: int
    last_seen: str


class AttackTypeEntry(BaseModel):
    attack_type: str
    count: int
    percentage: float


class TrendPoint(BaseModel):
    timestamp: str
    count: int


class TrendResponse(BaseModel):
    points: list[TrendPoint]
    interval: str
