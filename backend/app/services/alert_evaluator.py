from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, and_

from app.models.alert import AlertRule, Alert
from app.models.telemetry import TelemetryEvent
from app.models.device import Device, DeviceType


def evaluate_rules(db: Session) -> list[Alert]:
    """Evaluate all active alert rules and create alerts for threshold violations."""
    active_rules = db.query(AlertRule).filter(AlertRule.is_active == True).all()
    new_alerts = []

    for rule in active_rules:
        # Calculate time window
        window_start = datetime.utcnow() - timedelta(seconds=rule.window_seconds)

        # Get devices of the specified type
        devices = db.query(Device).filter(
            Device.device_type == DeviceType[rule.device_type]
        ).all()

        for device in devices:
            # Check if alert already exists for this rule+device in the time window
            existing_alert = db.query(Alert).filter(
                and_(
                    Alert.rule_id == rule.id,
                    Alert.device_id == device.id,
                    Alert.triggered_at >= window_start
                )
            ).first()

            if existing_alert:
                continue  # Skip if alert already exists

            # Query telemetry events for this device within the window
            events = db.query(TelemetryEvent).filter(
                and_(
                    TelemetryEvent.device_id == device.id,
                    TelemetryEvent.timestamp >= window_start
                )
            ).all()

            if not events:
                continue

            # Calculate metric value based on metric_field
            current_value = None

            if rule.metric_field == "severity_count_critical":
                # Count events with critical severity
                current_value = sum(1 for e in events if e.severity == "critical")
            else:
                # Get max value for numeric fields
                values = []
                for event in events:
                    field_value = getattr(event, rule.metric_field, None)
                    if field_value is not None:
                        values.append(float(field_value))

                if values:
                    current_value = max(values)

            if current_value is None:
                continue

            # Evaluate threshold
            threshold_exceeded = False

            if rule.operator == "gt":
                threshold_exceeded = current_value > rule.threshold_value
            elif rule.operator == "gte":
                threshold_exceeded = current_value >= rule.threshold_value
            elif rule.operator == "lt":
                threshold_exceeded = current_value < rule.threshold_value
            elif rule.operator == "lte":
                threshold_exceeded = current_value <= rule.threshold_value
            elif rule.operator == "eq":
                threshold_exceeded = current_value == rule.threshold_value

            if threshold_exceeded:
                # Create alert
                message = f"{rule.name}: {device.name} - {rule.metric_field}={current_value} (threshold: {rule.threshold_value})"
                alert = Alert(
                    rule_id=rule.id,
                    device_id=device.id,
                    message=message,
                    current_value=current_value,
                    threshold_value=rule.threshold_value,
                    is_acknowledged=False
                )
                db.add(alert)
                new_alerts.append(alert)

    db.commit()
    return new_alerts
