"""Seed sample data for testing (stdlib only)."""
import urllib.request
import json

BASE = "http://localhost:8000/api"

def post(path, data=None):
    url = BASE + path
    if data is not None:
        body = json.dumps(data).encode("utf-8")
        req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"}, method="POST")
    else:
        req = urllib.request.Request(url, data=b"", headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read())
        except:
            return e.code, {"detail": str(e)}

def get(path):
    url = BASE + path
    with urllib.request.urlopen(url) as resp:
        return resp.status, json.loads(resp.read())

# 1. Create sample devices (trailing slash!)
devices = [
    {"name": "FW-01", "ip_address": "10.0.1.1", "device_type": "FIREWALL", "status": "ACTIVE", "description": "Main Firewall"},
    {"name": "FW-02", "ip_address": "10.0.1.2", "device_type": "FIREWALL", "status": "ACTIVE", "description": "Backup Firewall"},
    {"name": "IPS-01", "ip_address": "10.0.2.1", "device_type": "IPS", "status": "ACTIVE", "description": "Primary IPS"},
    {"name": "IPS-02", "ip_address": "10.0.2.2", "device_type": "IPS", "status": "MAINTENANCE", "description": "Secondary IPS"},
    {"name": "DDoS-01", "ip_address": "10.0.3.1", "device_type": "ANTI_DDOS", "status": "ACTIVE", "description": "Anti-DDoS Appliance"},
    {"name": "WIPS-01", "ip_address": "10.0.4.1", "device_type": "WIPS", "status": "ACTIVE", "description": "Wireless IPS"},
    {"name": "WIPS-02", "ip_address": "10.0.4.2", "device_type": "WIPS", "status": "ERROR", "description": "Wireless IPS 2"},
]

print("=== Create Devices ===")
for d in devices:
    code, body = post("/devices/", d)
    if code == 201:
        print(f"  [OK] {d['name']} ({d['device_type']})")
    else:
        print(f"  [SKIP] {d['name']}: {body.get('detail', str(body))}")

# 2. Generate sample telemetry (100 events)
print("\n=== Generate Telemetry ===")
code, body = post("/telemetry/generate-sample")
print(f"  {body}")

# 3. Seed alert rules (3 rules)
print("\n=== Seed Alert Rules ===")
code, body = post("/alerts/rules/seed")
print(f"  {body}")

# 4. Evaluate alerts
print("\n=== Evaluate Alerts ===")
code, body = get("/alerts/evaluate")
print(f"  {body.get('message', str(body))}")

# 5. Check dashboard stats
print("\n=== Dashboard Stats ===")
code, body = get("/dashboard/stats")
print(f"  {body}")

print("\n=== DONE! Refresh http://localhost:3001 ===")
