from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.alert import AlertRule, Alert
from app.models.device import Device
from app.schemas.alert import (
    AlertRuleCreate,
    AlertRuleUpdate,
    AlertRuleResponse,
    AlertResponse
)
from app.services.alert_evaluator import evaluate_rules

router = APIRouter(prefix="/api/alerts", tags=["alerts"])


@router.get("/rules", response_model=list[AlertRuleResponse])
def get_rules(db: Session = Depends(get_db)):
    """Get all alert rules."""
    return db.query(AlertRule).all()


@router.post("/rules", response_model=AlertRuleResponse, status_code=201)
def create_rule(rule: AlertRuleCreate, db: Session = Depends(get_db)):
    """Create a new alert rule."""
    db_rule = AlertRule(**rule.model_dump())
    db.add(db_rule)
    db.commit()
    db.refresh(db_rule)
    return db_rule


@router.put("/rules/{rule_id}", response_model=AlertRuleResponse)
def update_rule(rule_id: int, rule: AlertRuleUpdate, db: Session = Depends(get_db)):
    """Update an alert rule."""
    db_rule = db.query(AlertRule).filter(AlertRule.id == rule_id).first()
    if not db_rule:
        raise HTTPException(status_code=404, detail="Alert rule not found")

    update_data = rule.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_rule, key, value)

    db.commit()
    db.refresh(db_rule)
    return db_rule


@router.delete("/rules/{rule_id}")
def delete_rule(rule_id: int, db: Session = Depends(get_db)):
    """Delete an alert rule."""
    db_rule = db.query(AlertRule).filter(AlertRule.id == rule_id).first()
    if not db_rule:
        raise HTTPException(status_code=404, detail="Alert rule not found")

    db.delete(db_rule)
    db.commit()
    return {"message": "Alert rule deleted successfully"}


@router.post("/rules/seed")
def seed_rules(db: Session = Depends(get_db)):
    """Seed sample alert rules."""
    sample_rules = [
        AlertRule(
            name="Anti-DDoS 고트래픽 감지",
            device_type="ANTI_DDOS",
            metric_field="current_rate",
            operator="gt",
            threshold_value=10000.0,
            severity="critical",
            window_seconds=60,
            is_active=True
        ),
        AlertRule(
            name="Firewall 세션 과부하",
            device_type="FIREWALL",
            metric_field="session_count",
            operator="gt",
            threshold_value=5000.0,
            severity="high",
            window_seconds=300,
            is_active=True
        ),
        AlertRule(
            name="IPS 크리티컬 위협 탐지",
            device_type="IPS",
            metric_field="severity_count_critical",
            operator="gte",
            threshold_value=1.0,
            severity="critical",
            window_seconds=60,
            is_active=True
        )
    ]

    db.add_all(sample_rules)
    db.commit()
    return {"message": f"Successfully seeded {len(sample_rules)} alert rules"}


@router.get("", response_model=list[AlertResponse])
def get_alerts(
    is_acknowledged: Optional[bool] = None,
    db: Session = Depends(get_db)
):
    """Get triggered alerts with optional filter."""
    query = db.query(Alert)

    if is_acknowledged is not None:
        query = query.filter(Alert.is_acknowledged == is_acknowledged)

    alerts = query.order_by(Alert.triggered_at.desc()).all()

    # Enrich with rule and device names
    result = []
    for alert in alerts:
        rule = db.query(AlertRule).filter(AlertRule.id == alert.rule_id).first()
        device = db.query(Device).filter(Device.id == alert.device_id).first()

        alert_dict = {
            "id": alert.id,
            "rule_id": alert.rule_id,
            "device_id": alert.device_id,
            "message": alert.message,
            "current_value": alert.current_value,
            "threshold_value": alert.threshold_value,
            "is_acknowledged": alert.is_acknowledged,
            "triggered_at": alert.triggered_at,
            "rule_name": rule.name if rule else None,
            "device_name": device.name if device else None
        }
        result.append(AlertResponse(**alert_dict))

    return result


@router.put("/{alert_id}/acknowledge")
def acknowledge_alert(alert_id: int, db: Session = Depends(get_db)):
    """Acknowledge an alert."""
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    alert.is_acknowledged = True
    db.commit()
    return {"message": "Alert acknowledged successfully"}


@router.get("/evaluate")
def evaluate_alert_rules(db: Session = Depends(get_db)):
    """Evaluate all active rules against recent telemetry."""
    new_alerts = evaluate_rules(db)

    # Enrich with rule and device names
    result = []
    for alert in new_alerts:
        rule = db.query(AlertRule).filter(AlertRule.id == alert.rule_id).first()
        device = db.query(Device).filter(Device.id == alert.device_id).first()

        alert_dict = {
            "id": alert.id,
            "rule_id": alert.rule_id,
            "device_id": alert.device_id,
            "message": alert.message,
            "current_value": alert.current_value,
            "threshold_value": alert.threshold_value,
            "is_acknowledged": alert.is_acknowledged,
            "triggered_at": alert.triggered_at,
            "rule_name": rule.name if rule else None,
            "device_name": device.name if device else None
        }
        result.append(alert_dict)

    return {
        "message": f"Evaluated rules and created {len(new_alerts)} new alerts",
        "alerts": result
    }
