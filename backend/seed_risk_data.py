"""Seed risk-test telemetry data: different risk patterns per device."""
import urllib.request
import json
from datetime import datetime, timedelta

BASE = "http://localhost:8000/api"

def post(path, data):
    url = BASE + path
    body = json.dumps(data).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as e:
        return e.code, {}

def get(path):
    with urllib.request.urlopen(BASE + path) as resp:
        return resp.status, json.loads(resp.read())

# Get existing devices
_, devices = get("/devices/")
device_map = {d["name"]: d["id"] for d in devices}
print(f"Found {len(devices)} devices: {list(device_map.keys())}")

now = datetime.utcnow()
events = []

# ============================================================
# FW-01: "위험" - CPU/MEM 계속 증가 추세 + critical 이벤트 다수
# ============================================================
if "FW-01" in device_map:
    did = device_map["FW-01"]
    for h in range(24):
        t = (now - timedelta(hours=23 - h)).isoformat()
        # CPU: 50% -> 95% 증가 추세
        cpu = 50 + (h * 2.0)
        # MEM: 60% -> 92% 증가 추세
        mem = 60 + (h * 1.4)
        disk = 45 + (h * 0.3)
        sev = "critical" if h >= 18 else ("high" if h >= 12 else "medium")
        events.append({
            "device_id": did, "event_type": "TRAFFIC", "severity": sev,
            "source_ip": f"192.168.1.{h+1}", "dest_ip": "10.0.1.1",
            "protocol": "TCP", "action": "deny" if h >= 18 else "allow",
            "session_count": 3000 + h * 300,
            "bytes_total": 5000000 + h * 500000,
            "cpu_usage": round(min(cpu, 99), 1),
            "memory_usage": round(min(mem, 98), 1),
            "disk_usage": round(min(disk, 85), 1),
            "timestamp": t,
        })
    print(f"  FW-01 (id={did}): 24 events - 위험 패턴 (CPU/MEM 급등, critical 이벤트)")

# ============================================================
# FW-02: "안전" - 안정적 낮은 수치
# ============================================================
if "FW-02" in device_map:
    did = device_map["FW-02"]
    for h in range(24):
        t = (now - timedelta(hours=23 - h)).isoformat()
        events.append({
            "device_id": did, "event_type": "TRAFFIC", "severity": "info",
            "source_ip": f"192.168.2.{h+1}", "dest_ip": "10.0.1.2",
            "protocol": "TCP", "action": "allow",
            "session_count": 500 + (h % 5) * 50,
            "bytes_total": 1000000,
            "cpu_usage": round(20 + (h % 8) * 1.5, 1),
            "memory_usage": round(30 + (h % 6) * 1.0, 1),
            "disk_usage": round(25 + (h % 4) * 0.5, 1),
            "timestamp": t,
        })
    print(f"  FW-02 (id={did}): 24 events - 안전 패턴 (낮고 안정)")

# ============================================================
# IPS-01: "경고" - critical/high 이벤트 빈번 + MEM 높음
# ============================================================
if "IPS-01" in device_map:
    did = device_map["IPS-01"]
    for h in range(24):
        t = (now - timedelta(hours=23 - h)).isoformat()
        sev = "critical" if h % 3 == 0 else ("high" if h % 2 == 0 else "medium")
        events.append({
            "device_id": did, "event_type": "THREAT", "severity": sev,
            "source_ip": f"203.0.113.{h+1}", "dest_ip": "10.0.2.1",
            "protocol": "TCP", "action": "block",
            "threat_name": "SQL Injection" if sev == "critical" else "Port Scanning",
            "attack_type": "Injection" if sev == "critical" else "Reconnaissance",
            "cpu_usage": round(55 + h * 0.8, 1),
            "memory_usage": round(70 + h * 0.5, 1),
            "disk_usage": round(40 + h * 0.2, 1),
            "timestamp": t,
        })
    print(f"  IPS-01 (id={did}): 24 events - 경고 패턴 (critical 빈번, MEM 높음)")

# ============================================================
# IPS-02: "주의" - 약간 높은 CPU, 간헐적 high 이벤트
# ============================================================
if "IPS-02" in device_map:
    did = device_map["IPS-02"]
    for h in range(24):
        t = (now - timedelta(hours=23 - h)).isoformat()
        sev = "high" if h % 6 == 0 else ("medium" if h % 3 == 0 else "low")
        events.append({
            "device_id": did, "event_type": "THREAT", "severity": sev,
            "source_ip": f"198.51.100.{h+1}", "dest_ip": "10.0.2.2",
            "protocol": "TCP", "action": "alert",
            "threat_name": "Brute Force" if sev == "high" else "Suspicious Activity",
            "attack_type": "Brute Force",
            "cpu_usage": round(45 + h * 0.7, 1),
            "memory_usage": round(50 + h * 0.3, 1),
            "disk_usage": round(35 + h * 0.1, 1),
            "timestamp": t,
        })
    print(f"  IPS-02 (id={did}): 24 events - 주의 패턴 (간헐적 high, CPU 약간 높음)")

# ============================================================
# DDoS-01: "위험" - current_rate 급등 + CPU 과부하
# ============================================================
if "DDoS-01" in device_map:
    did = device_map["DDoS-01"]
    for h in range(24):
        t = (now - timedelta(hours=23 - h)).isoformat()
        rate = 5000 + h * 1000  # 5000 -> 29000
        sev = "critical" if rate > 15000 else ("high" if rate > 10000 else "medium")
        events.append({
            "device_id": did, "event_type": "DOS_PROTECTION", "severity": sev,
            "source_ip": f"45.33.32.{h+1}", "dest_ip": "10.0.3.1",
            "protocol": "UDP", "action": "block" if rate > 10000 else "monitor",
            "current_rate": round(rate, 1),
            "threshold_value": 10000.0,
            "cpu_usage": round(60 + h * 1.5, 1),
            "memory_usage": round(55 + h * 1.2, 1),
            "disk_usage": round(50 + h * 0.4, 1),
            "timestamp": t,
        })
    print(f"  DDoS-01 (id={did}): 24 events - 위험 패턴 (rate 급등, CPU 과부하)")

# ============================================================
# WIPS-01: "안전" - 낮은 위협, 안정적 리소스
# ============================================================
if "WIPS-01" in device_map:
    did = device_map["WIPS-01"]
    for h in range(24):
        t = (now - timedelta(hours=23 - h)).isoformat()
        events.append({
            "device_id": did, "event_type": "WILDFIRE", "severity": "low",
            "source_ip": f"10.0.4.{h+1}", "dest_ip": "10.0.4.100",
            "protocol": "TCP", "action": "alert",
            "threat_name": "Suspicious Activity",
            "cpu_usage": round(15 + (h % 10) * 1.0, 1),
            "memory_usage": round(25 + (h % 8) * 0.8, 1),
            "disk_usage": round(20 + (h % 6) * 0.5, 1),
            "timestamp": t,
        })
    print(f"  WIPS-01 (id={did}): 24 events - 안전 패턴 (낮은 위협)")

# ============================================================
# WIPS-02: "경고" - DISK 급등 + critical 이벤트
# ============================================================
if "WIPS-02" in device_map:
    did = device_map["WIPS-02"]
    for h in range(24):
        t = (now - timedelta(hours=23 - h)).isoformat()
        sev = "critical" if h >= 20 else ("high" if h >= 15 else "medium")
        events.append({
            "device_id": did, "event_type": "WILDFIRE", "severity": sev,
            "source_ip": f"10.0.4.{h+50}", "dest_ip": "10.0.4.200",
            "protocol": "TCP", "action": "block" if h >= 15 else "alert",
            "threat_name": "Ransomware.Detected" if sev == "critical" else "Malware.Downloader",
            "cpu_usage": round(40 + h * 1.0, 1),
            "memory_usage": round(50 + h * 0.8, 1),
            "disk_usage": round(40 + h * 2.2, 1),
            "timestamp": t,
        })
    print(f"  WIPS-02 (id={did}): 24 events - 경고 패턴 (DISK 급등, 랜섬웨어)")

# Batch ingest
print(f"\n=== Ingesting {len(events)} events ===")
code, body = post("/telemetry/ingest/batch", {"events": events})
print(f"  Status: {code}, Ingested: {body.get('ingested', '?')}")

# Check risk scores
print("\n=== Device Risk Scores ===")
_, risks = get("/dashboard/device-risk")
for r in risks:
    bar = "#" * int(r["risk_score"] / 5) + "." * (20 - int(r["risk_score"] / 5))
    print(f"  {r['device_name']:10s} [{bar}] {r['risk_score']:5.1f}% ({r['risk_level']})")
    f = r["factors"]
    print(f"             CPU:{f['cpu_current']:.0f}% MEM:{f['memory_current']:.0f}% DISK:{f['disk_current']:.0f}% | "
          f"Critical:{f['critical_events']} High:{f['high_events']}")

print("\n=== DONE! Refresh http://localhost:3001/dashboard ===")
