from pydantic import BaseModel


class DashboardStatsResponse(BaseModel):
    total: int
    by_type: dict
    by_status: dict


class TopologyNode(BaseModel):
    id: int
    name: str
    device_type: str
    status: str
    ip_address: str


class TopologyEdge(BaseModel):
    source: str
    target: str
    order: int


class TopologyLayer(BaseModel):
    id: str
    label: str
    order: int


class TopologyResponse(BaseModel):
    nodes: list[TopologyNode]
    edges: list[TopologyEdge]
    layers: list[TopologyLayer]


class DeviceRiskFactors(BaseModel):
    cpu_trend: float
    memory_trend: float
    disk_trend: float
    cpu_current: float
    memory_current: float
    disk_current: float
    critical_events: int
    high_events: int


class DeviceRiskResponse(BaseModel):
    device_id: int
    device_name: str
    device_type: str
    risk_score: float
    risk_level: str
    factors: DeviceRiskFactors
