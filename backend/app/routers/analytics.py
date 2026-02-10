from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func
import io

from app.database import get_db
from app.models.telemetry import TelemetryEvent, EventType
from app.schemas.analytics import (
    ThreatSummary,
    TopSourceEntry,
    TopTargetEntry,
    AttackTypeEntry,
    TrendPoint,
    TrendResponse
)

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


def parse_period(period: str) -> timedelta:
    """Convert period string to timedelta."""
    period_map = {
        "1h": timedelta(hours=1),
        "6h": timedelta(hours=6),
        "24h": timedelta(hours=24),
        "7d": timedelta(days=7),
        "30d": timedelta(days=30)
    }
    return period_map.get(period, timedelta(hours=24))


@router.get("/threat-summary", response_model=ThreatSummary)
def get_threat_summary(period: str = "24h", db: Session = Depends(get_db)):
    """Get threat summary statistics."""
    time_delta = parse_period(period)
    start_time = datetime.utcnow() - time_delta

    # Query threat events within period
    events = db.query(TelemetryEvent).filter(
        TelemetryEvent.event_type == EventType.THREAT,
        TelemetryEvent.timestamp >= start_time
    ).all()

    total_events = len(events)
    critical_count = sum(1 for e in events if e.severity == "critical")
    high_count = sum(1 for e in events if e.severity == "high")
    medium_count = sum(1 for e in events if e.severity == "medium")
    low_count = sum(1 for e in events if e.severity == "low")

    # Find top attack type
    attack_types = {}
    for event in events:
        if event.attack_type:
            attack_types[event.attack_type] = attack_types.get(event.attack_type, 0) + 1

    top_attack_type = None
    if attack_types:
        top_attack_type = max(attack_types, key=attack_types.get)

    return ThreatSummary(
        total_events=total_events,
        critical_count=critical_count,
        high_count=high_count,
        medium_count=medium_count,
        low_count=low_count,
        top_attack_type=top_attack_type,
        period=period
    )


@router.get("/top-sources", response_model=list[TopSourceEntry])
def get_top_sources(period: str = "24h", limit: int = 10, db: Session = Depends(get_db)):
    """Get top source IPs by event count."""
    time_delta = parse_period(period)
    start_time = datetime.utcnow() - time_delta

    # Query and group by source IP
    results = db.query(
        TelemetryEvent.source_ip,
        func.count(TelemetryEvent.id).label("count"),
        func.max(TelemetryEvent.timestamp).label("last_seen")
    ).filter(
        TelemetryEvent.timestamp >= start_time,
        TelemetryEvent.source_ip.isnot(None)
    ).group_by(
        TelemetryEvent.source_ip
    ).order_by(
        func.count(TelemetryEvent.id).desc()
    ).limit(limit).all()

    return [
        TopSourceEntry(
            source_ip=r.source_ip,
            count=r.count,
            last_seen=r.last_seen.isoformat()
        )
        for r in results
    ]


@router.get("/top-targets", response_model=list[TopTargetEntry])
def get_top_targets(period: str = "24h", limit: int = 10, db: Session = Depends(get_db)):
    """Get top destination IPs by event count."""
    time_delta = parse_period(period)
    start_time = datetime.utcnow() - time_delta

    # Query and group by destination IP
    results = db.query(
        TelemetryEvent.dest_ip,
        func.count(TelemetryEvent.id).label("count"),
        func.max(TelemetryEvent.timestamp).label("last_seen")
    ).filter(
        TelemetryEvent.timestamp >= start_time,
        TelemetryEvent.dest_ip.isnot(None)
    ).group_by(
        TelemetryEvent.dest_ip
    ).order_by(
        func.count(TelemetryEvent.id).desc()
    ).limit(limit).all()

    return [
        TopTargetEntry(
            dest_ip=r.dest_ip,
            count=r.count,
            last_seen=r.last_seen.isoformat()
        )
        for r in results
    ]


@router.get("/attack-types", response_model=list[AttackTypeEntry])
def get_attack_types(period: str = "24h", db: Session = Depends(get_db)):
    """Get attack type distribution."""
    time_delta = parse_period(period)
    start_time = datetime.utcnow() - time_delta

    # Query and group by attack type
    results = db.query(
        TelemetryEvent.attack_type,
        func.count(TelemetryEvent.id).label("count")
    ).filter(
        TelemetryEvent.timestamp >= start_time,
        TelemetryEvent.attack_type.isnot(None)
    ).group_by(
        TelemetryEvent.attack_type
    ).order_by(
        func.count(TelemetryEvent.id).desc()
    ).all()

    total = sum(r.count for r in results)

    return [
        AttackTypeEntry(
            attack_type=r.attack_type,
            count=r.count,
            percentage=round((r.count / total * 100), 2) if total > 0 else 0
        )
        for r in results
    ]


@router.get("/trend", response_model=TrendResponse)
def get_trend(period: str = "24h", interval: str = "1h", db: Session = Depends(get_db)):
    """Get time series trend data."""
    time_delta = parse_period(period)
    start_time = datetime.utcnow() - time_delta

    # Parse interval
    interval_map = {
        "5m": timedelta(minutes=5),
        "15m": timedelta(minutes=15),
        "1h": timedelta(hours=1),
        "6h": timedelta(hours=6),
        "1d": timedelta(days=1)
    }
    interval_delta = interval_map.get(interval, timedelta(hours=1))

    # Query all events in period
    events = db.query(TelemetryEvent).filter(
        TelemetryEvent.timestamp >= start_time
    ).order_by(TelemetryEvent.timestamp).all()

    # Group events by interval
    points = []
    current_time = start_time

    while current_time < datetime.utcnow():
        next_time = current_time + interval_delta
        count = sum(1 for e in events if current_time <= e.timestamp < next_time)

        points.append(TrendPoint(
            timestamp=current_time.isoformat(),
            count=count
        ))
        current_time = next_time

    return TrendResponse(points=points, interval=interval)


@router.get("/export/excel")
def export_excel(period: str = "24h", db: Session = Depends(get_db)):
    """Export analytics data as Excel file."""
    try:
        from openpyxl import Workbook
        from openpyxl.styles import Font, PatternFill
    except ImportError:
        return {"error": "openpyxl not installed"}

    time_delta = parse_period(period)
    start_time = datetime.utcnow() - time_delta

    # Create workbook
    wb = Workbook()

    # Sheet 1: Summary
    ws_summary = wb.active
    ws_summary.title = "Summary"
    ws_summary["A1"] = "Analytics Report"
    ws_summary["A1"].font = Font(size=16, bold=True)
    ws_summary["A2"] = f"Period: {period}"
    ws_summary["A3"] = f"Generated: {datetime.utcnow().isoformat()}"

    # Get summary stats
    total_events = db.query(TelemetryEvent).filter(
        TelemetryEvent.timestamp >= start_time
    ).count()

    threat_events = db.query(TelemetryEvent).filter(
        TelemetryEvent.event_type == EventType.THREAT,
        TelemetryEvent.timestamp >= start_time
    ).count()

    ws_summary["A5"] = "Total Events"
    ws_summary["B5"] = total_events
    ws_summary["A6"] = "Threat Events"
    ws_summary["B6"] = threat_events

    # Sheet 2: Events
    ws_events = wb.create_sheet("Events")
    headers = ["ID", "Device ID", "Event Type", "Severity", "Source IP", "Dest IP", "Timestamp"]
    ws_events.append(headers)

    # Style header
    for cell in ws_events[1]:
        cell.font = Font(bold=True)
        cell.fill = PatternFill(start_color="CCCCCC", end_color="CCCCCC", fill_type="solid")

    events = db.query(TelemetryEvent).filter(
        TelemetryEvent.timestamp >= start_time
    ).order_by(TelemetryEvent.timestamp.desc()).limit(1000).all()

    for event in events:
        ws_events.append([
            event.id,
            event.device_id,
            event.event_type.value,
            event.severity,
            event.source_ip or "",
            event.dest_ip or "",
            event.timestamp.isoformat()
        ])

    # Sheet 3: Attack Types
    ws_attacks = wb.create_sheet("Attack Types")
    ws_attacks.append(["Attack Type", "Count", "Percentage"])

    # Style header
    for cell in ws_attacks[1]:
        cell.font = Font(bold=True)
        cell.fill = PatternFill(start_color="CCCCCC", end_color="CCCCCC", fill_type="solid")

    attack_results = db.query(
        TelemetryEvent.attack_type,
        func.count(TelemetryEvent.id).label("count")
    ).filter(
        TelemetryEvent.timestamp >= start_time,
        TelemetryEvent.attack_type.isnot(None)
    ).group_by(
        TelemetryEvent.attack_type
    ).all()

    attack_total = sum(r.count for r in attack_results)
    for r in attack_results:
        percentage = round((r.count / attack_total * 100), 2) if attack_total > 0 else 0
        ws_attacks.append([r.attack_type, r.count, f"{percentage}%"])

    # Sheet 4: Top Sources
    ws_sources = wb.create_sheet("Top Sources")
    ws_sources.append(["Source IP", "Count", "Last Seen"])

    # Style header
    for cell in ws_sources[1]:
        cell.font = Font(bold=True)
        cell.fill = PatternFill(start_color="CCCCCC", end_color="CCCCCC", fill_type="solid")

    source_results = db.query(
        TelemetryEvent.source_ip,
        func.count(TelemetryEvent.id).label("count"),
        func.max(TelemetryEvent.timestamp).label("last_seen")
    ).filter(
        TelemetryEvent.timestamp >= start_time,
        TelemetryEvent.source_ip.isnot(None)
    ).group_by(
        TelemetryEvent.source_ip
    ).order_by(
        func.count(TelemetryEvent.id).desc()
    ).limit(20).all()

    for r in source_results:
        ws_sources.append([r.source_ip, r.count, r.last_seen.isoformat()])

    # Save to BytesIO
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)

    # Return as streaming response
    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": f"attachment; filename=analytics_{period}_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.xlsx"
        }
    )
