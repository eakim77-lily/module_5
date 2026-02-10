from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta

from app.database import get_db
from app.models.device import Device, DeviceType, DeviceStatus
from app.models.telemetry import TelemetryEvent
from app.schemas.dashboard import (
    DashboardStatsResponse,
    TopologyResponse,
    TopologyNode,
    TopologyEdge,
    TopologyLayer,
    DeviceRiskResponse,
    DeviceRiskFactors
)

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=DashboardStatsResponse)
def get_dashboard_stats(db: Session = Depends(get_db)):
    """Get device statistics for dashboard."""
    total = db.query(Device).count()

    # Count by type
    by_type = {}
    for device_type in DeviceType:
        count = db.query(Device).filter(Device.device_type == device_type).count()
        by_type[device_type.value] = count

    # Count by status
    by_status = {}
    for status in DeviceStatus:
        count = db.query(Device).filter(Device.status == status).count()
        by_status[status.value] = count

    return DashboardStatsResponse(
        total=total,
        by_type=by_type,
        by_status=by_status
    )


@router.get("/topology", response_model=TopologyResponse)
def get_topology(db: Session = Depends(get_db)):
    """Get network topology data."""
    devices = db.query(Device).all()

    # Create nodes from devices
    nodes = [
        TopologyNode(
            id=device.id,
            name=device.name,
            device_type=device.device_type.value,
            status=device.status.value,
            ip_address=device.ip_address
        )
        for device in devices
    ]

    # Define layer order and labels
    layer_definitions = [
        ("Internet", "Internet", 0),
        (DeviceType.FIREWALL.value, "Firewall", 1),
        (DeviceType.IPS.value, "IPS", 2),
        (DeviceType.ANTI_DDOS.value, "Anti-DDoS", 3),
        (DeviceType.WIPS.value, "WIPS", 4),
        ("Internal_LAN", "Internal LAN", 5)
    ]

    # Find which device types actually exist
    existing_types = set(device.device_type.value for device in devices)

    # Create layers (only include device type layers that have devices, always include virtual layers)
    layers = []
    active_layers = []

    for layer_id, label, order in layer_definitions:
        # Always include virtual layers (Internet and Internal LAN)
        if layer_id in ["Internet", "Internal_LAN"]:
            layers.append(TopologyLayer(id=layer_id, label=label, order=order))
            active_layers.append((layer_id, order))
        # Only include device type layers if they have devices
        elif layer_id in existing_types:
            layers.append(TopologyLayer(id=layer_id, label=label, order=order))
            active_layers.append((layer_id, order))

    # Sort active layers by order
    active_layers.sort(key=lambda x: x[1])

    # Create edges between adjacent layers
    edges = []
    edge_order = 0

    for i in range(len(active_layers) - 1):
        source_layer = active_layers[i][0]
        target_layer = active_layers[i + 1][0]

        edges.append(TopologyEdge(
            source=source_layer,
            target=target_layer,
            order=edge_order
        ))
        edge_order += 1

    return TopologyResponse(
        nodes=nodes,
        edges=edges,
        layers=layers
    )


@router.get("/devices-by-type")
def get_devices_by_type(db: Session = Depends(get_db)):
    """Get devices grouped by type."""
    result = {}

    for device_type in DeviceType:
        devices = db.query(Device).filter(Device.device_type == device_type).all()
        result[device_type.value] = [
            {
                "id": device.id,
                "name": device.name,
                "ip_address": device.ip_address,
                "status": device.status.value
            }
            for device in devices
        ]

    return result


def calculate_device_risk(events: list[TelemetryEvent]) -> dict:
    """
    Calculate risk score based on telemetry events.
    Returns risk_score (0-100), risk_level, and factors.
    """
    if not events:
        return {
            "risk_score": 0.0,
            "risk_level": "안전",
            "factors": {
                "cpu_trend": 0.0,
                "memory_trend": 0.0,
                "disk_trend": 0.0,
                "cpu_current": 0.0,
                "memory_current": 0.0,
                "disk_current": 0.0,
                "critical_events": 0,
                "high_events": 0
            }
        }

    # Sort events by timestamp
    events_sorted = sorted(events, key=lambda e: e.timestamp)

    # Calculate current levels (average of recent events)
    cpu_values = [e.cpu_usage for e in events if e.cpu_usage is not None]
    memory_values = [e.memory_usage for e in events if e.memory_usage is not None]
    disk_values = [e.disk_usage for e in events if e.disk_usage is not None]

    cpu_current = sum(cpu_values) / len(cpu_values) if cpu_values else 0.0
    memory_current = sum(memory_values) / len(memory_values) if memory_values else 0.0
    disk_current = sum(disk_values) / len(disk_values) if disk_values else 0.0

    # Calculate trends (compare first half vs second half)
    def calculate_trend(values: list[float]) -> float:
        if len(values) <= 1:
            return 0.0
        mid = len(values) // 2
        first_half_avg = sum(values[:mid]) / len(values[:mid]) if values[:mid] else 0.0
        second_half_avg = sum(values[mid:]) / len(values[mid:]) if values[mid:] else 0.0
        return second_half_avg - first_half_avg

    cpu_trend = calculate_trend(cpu_values)
    memory_trend = calculate_trend(memory_values)
    disk_trend = calculate_trend(disk_values)

    # Count severity events
    critical_count = sum(1 for e in events if e.severity == "critical")
    high_count = sum(1 for e in events if e.severity == "high")

    # Calculate risk score (total 100 points)
    score = 0.0

    # 1. CPU current level (15 points)
    if cpu_current >= 85:
        score += 15
    elif cpu_current >= 70:
        score += 10
    elif cpu_current >= 55:
        score += 5
    elif cpu_current >= 40:
        score += 2

    # 2. Memory current level (15 points)
    if memory_current >= 85:
        score += 15
    elif memory_current >= 70:
        score += 10
    elif memory_current >= 55:
        score += 5
    elif memory_current >= 40:
        score += 2

    # 3. Disk current level (10 points)
    if disk_current >= 85:
        score += 10
    elif disk_current >= 70:
        score += 7
    elif disk_current >= 55:
        score += 4
    elif disk_current >= 40:
        score += 2

    # 4. CPU trend (15 points) - positive trend increases score
    if cpu_trend > 0:
        score += min(cpu_trend * 1.5, 15)

    # 5. Memory trend (15 points)
    if memory_trend > 0:
        score += min(memory_trend * 1.5, 15)

    # 6. Disk trend (10 points)
    if disk_trend > 0:
        score += min(disk_trend * 1.5, 10)

    # 7. Critical event ratio (10 points)
    critical_ratio = critical_count / len(events) if events else 0
    score += min(critical_ratio * 30, 10)

    # 8. High event ratio (10 points)
    high_ratio = high_count / len(events) if events else 0
    score += min(high_ratio * 25, 10)

    # Determine risk level
    if score <= 25:
        risk_level = "안전"
    elif score <= 50:
        risk_level = "주의"
    elif score <= 75:
        risk_level = "경고"
    else:
        risk_level = "위험"

    return {
        "risk_score": round(score, 2),
        "risk_level": risk_level,
        "factors": {
            "cpu_trend": round(cpu_trend, 2),
            "memory_trend": round(memory_trend, 2),
            "disk_trend": round(disk_trend, 2),
            "cpu_current": round(cpu_current, 2),
            "memory_current": round(memory_current, 2),
            "disk_current": round(disk_current, 2),
            "critical_events": critical_count,
            "high_events": high_count
        }
    }


@router.get("/device-risk", response_model=list[DeviceRiskResponse])
def get_device_risk(db: Session = Depends(get_db)):
    """
    Calculate device failure risk based on last 24 hours telemetry.
    Returns risk score (0-100), risk level, and contributing factors.
    """
    devices = db.query(Device).all()
    time_threshold = datetime.utcnow() - timedelta(hours=24)

    result = []

    for device in devices:
        # Get telemetry events from last 24 hours
        events = db.query(TelemetryEvent).filter(
            TelemetryEvent.device_id == device.id,
            TelemetryEvent.timestamp >= time_threshold
        ).all()

        # Calculate risk
        risk_data = calculate_device_risk(events)

        result.append(DeviceRiskResponse(
            device_id=device.id,
            device_name=device.name,
            device_type=device.device_type.value,
            risk_score=risk_data["risk_score"],
            risk_level=risk_data["risk_level"],
            factors=DeviceRiskFactors(**risk_data["factors"])
        ))

    return result
