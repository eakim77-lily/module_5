import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

from app.models.device import Device, DeviceType
from app.models.telemetry import TelemetryEvent, EventType


def generate_sample_telemetry(db: Session) -> list[TelemetryEvent]:
    """Generate realistic sample telemetry data for all devices."""
    devices = db.query(Device).all()

    if not devices:
        return []

    events = []
    now = datetime.utcnow()

    # Threat types for IPS
    threat_types = [
        ("SQL Injection", "high"),
        ("Cross-Site Scripting (XSS)", "medium"),
        ("Buffer Overflow", "critical"),
        ("Command Injection", "high"),
        ("Path Traversal", "medium"),
        ("Remote Code Execution", "critical"),
        ("Brute Force Attack", "high"),
        ("Port Scanning", "low"),
        ("Malware Detected", "critical"),
        ("Suspicious Activity", "medium")
    ]

    # Generate events for each device
    for device in devices:
        # Generate 10-15 events per device
        num_events = random.randint(10, 15)

        for _ in range(num_events):
            # Random timestamp within last 24 hours
            random_seconds = random.randint(0, 24 * 3600)
            timestamp = now - timedelta(seconds=random_seconds)

            event = None

            if device.device_type == DeviceType.FIREWALL:
                # TRAFFIC events
                session_count = random.randint(100, 8000)
                event = TelemetryEvent(
                    device_id=device.id,
                    event_type=EventType.TRAFFIC,
                    severity=random.choice(["info", "low", "medium"]),
                    source_ip=f"{random.randint(1, 223)}.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 254)}",
                    dest_ip=f"10.0.{random.randint(1, 255)}.{random.randint(1, 254)}",
                    source_port=random.randint(1024, 65535),
                    dest_port=random.choice([80, 443, 22, 3389, 8080]),
                    protocol=random.choice(["TCP", "UDP", "ICMP"]),
                    action=random.choice(["allow", "allow", "allow", "deny"]),  # More allows
                    bytes_total=random.uniform(1000, 50000000),
                    packets_total=random.randint(10, 100000),
                    session_count=session_count,
                    timestamp=timestamp
                )

            elif device.device_type == DeviceType.IPS:
                # THREAT events
                threat_name, severity = random.choice(threat_types)
                event = TelemetryEvent(
                    device_id=device.id,
                    event_type=EventType.THREAT,
                    severity=severity,
                    source_ip=f"{random.randint(1, 223)}.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 254)}",
                    dest_ip=f"10.0.{random.randint(1, 255)}.{random.randint(1, 254)}",
                    source_port=random.randint(1024, 65535),
                    dest_port=random.choice([80, 443, 22, 3389, 8080]),
                    protocol=random.choice(["TCP", "UDP"]),
                    action=random.choice(["alert", "block", "drop"]),
                    threat_name=threat_name,
                    attack_type=threat_name,
                    timestamp=timestamp
                )

            elif device.device_type == DeviceType.ANTI_DDOS:
                # DOS_PROTECTION events
                current_rate = random.uniform(1000, 25000)
                threshold = 10000.0
                event = TelemetryEvent(
                    device_id=device.id,
                    event_type=EventType.DOS_PROTECTION,
                    severity="critical" if current_rate > threshold else random.choice(["info", "low", "medium"]),
                    source_ip=f"{random.randint(1, 223)}.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 254)}",
                    dest_ip=f"10.0.{random.randint(1, 255)}.{random.randint(1, 254)}",
                    protocol=random.choice(["TCP", "UDP", "ICMP"]),
                    action="block" if current_rate > threshold else "monitor",
                    current_rate=current_rate,
                    threshold_value=threshold,
                    max_rate=random.uniform(current_rate, 30000),
                    timestamp=timestamp
                )

            elif device.device_type == DeviceType.WIPS:
                # WILDFIRE and URL_FILTERING events
                event_type = random.choice([EventType.WILDFIRE, EventType.URL_FILTERING])
                if event_type == EventType.WILDFIRE:
                    event = TelemetryEvent(
                        device_id=device.id,
                        event_type=EventType.WILDFIRE,
                        severity=random.choice(["high", "critical", "medium"]),
                        source_ip=f"{random.randint(1, 223)}.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 254)}",
                        dest_ip=f"10.0.{random.randint(1, 255)}.{random.randint(1, 254)}",
                        protocol="TCP",
                        action=random.choice(["block", "alert"]),
                        threat_name=random.choice(["Trojan.Generic", "Malware.Downloader", "Ransomware.Detected"]),
                        timestamp=timestamp
                    )
                else:
                    event = TelemetryEvent(
                        device_id=device.id,
                        event_type=EventType.URL_FILTERING,
                        severity=random.choice(["low", "medium", "info"]),
                        source_ip=f"10.0.{random.randint(1, 255)}.{random.randint(1, 254)}",
                        dest_ip=f"{random.randint(1, 223)}.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 254)}",
                        protocol="TCP",
                        action=random.choice(["block", "allow"]),
                        threat_name=random.choice(["Phishing Site", "Malicious URL", "Adult Content"]),
                        timestamp=timestamp
                    )

            if event:
                # 모든 장비에 CPU/메모리/디스크 사용률 추가
                event.cpu_usage = round(random.uniform(5, 95), 1)
                event.memory_usage = round(random.uniform(20, 90), 1)
                event.disk_usage = round(random.uniform(15, 85), 1)
                # 일부 이벤트는 높은 리소스 사용률 (경고 수준)
                if random.random() < 0.15:
                    event.cpu_usage = round(random.uniform(85, 99), 1)
                if random.random() < 0.1:
                    event.memory_usage = round(random.uniform(85, 98), 1)
                events.append(event)

    # Save to database
    db.add_all(events)
    db.commit()

    return events
