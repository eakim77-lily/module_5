from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.telemetry import TelemetryEvent, EventType
from app.schemas.telemetry import (
    TelemetryEventCreate,
    TelemetryEventResponse,
    TelemetryBatchCreate
)
from app.services.simulator import generate_sample_telemetry

router = APIRouter(prefix="/api/telemetry", tags=["telemetry"])


@router.post("/ingest", response_model=TelemetryEventResponse, status_code=201)
def ingest_event(event: TelemetryEventCreate, db: Session = Depends(get_db)):
    """Ingest a single telemetry event."""
    db_event = TelemetryEvent(**event.model_dump())
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event


@router.post("/ingest/batch", status_code=201)
def ingest_batch(batch: TelemetryBatchCreate, db: Session = Depends(get_db)):
    """Ingest multiple telemetry events at once."""
    db_events = [TelemetryEvent(**event.model_dump()) for event in batch.events]
    db.add_all(db_events)
    db.commit()
    return {"message": f"Successfully ingested {len(db_events)} events"}


@router.get("/events", response_model=list[TelemetryEventResponse])
def get_events(
    device_id: Optional[int] = None,
    event_type: Optional[EventType] = None,
    severity: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    db: Session = Depends(get_db)
):
    """Get telemetry events with optional filters."""
    query = db.query(TelemetryEvent)

    if device_id:
        query = query.filter(TelemetryEvent.device_id == device_id)

    if event_type:
        query = query.filter(TelemetryEvent.event_type == event_type)

    if severity:
        query = query.filter(TelemetryEvent.severity == severity)

    query = query.order_by(TelemetryEvent.timestamp.desc())
    query = query.offset(offset).limit(limit)

    return query.all()


@router.get("/events/{event_id}", response_model=TelemetryEventResponse)
def get_event(event_id: int, db: Session = Depends(get_db)):
    """Get a single telemetry event by ID."""
    event = db.query(TelemetryEvent).filter(TelemetryEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event


@router.post("/generate-sample")
def generate_sample(db: Session = Depends(get_db)):
    """Generate 100 sample telemetry events."""
    events = generate_sample_telemetry(db)
    return {
        "message": f"Successfully generated {len(events)} sample events",
        "count": len(events)
    }
