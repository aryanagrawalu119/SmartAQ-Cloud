"""SmartAQ Cloud backend tests — covers root, ThingSpeak proxy, AQI calc, and status CRUD."""
import os
import pytest
import requests
from pathlib import Path
from dotenv import load_dotenv

# Load frontend .env for BASE_URL
load_dotenv(Path(__file__).resolve().parents[2] / "frontend" / ".env")

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# -------- Root --------
class TestRoot:
    def test_root_ok(self, client):
        r = client.get(f"{API}/", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data.get("service") == "SmartAQ Cloud API"
        assert data.get("status") == "ok"


# -------- ThingSpeak proxy --------
class TestThingSpeak:
    def test_latest(self, client):
        r = client.get(f"{API}/thingspeak/latest", timeout=20)
        assert r.status_code == 200
        data = r.json()
        assert data["channel_id"] == "3355744"
        # Channel has 0 feeds → should fallback to simulated
        assert data["source"] == "simulated"
        reading = data["reading"]
        for k in ["pm1", "pm25", "pm10", "aqi", "co2", "temperature", "humidity", "status", "timestamp"]:
            assert k in reading, f"missing field {k}"
        assert reading["pm25"] is not None
        assert reading["aqi"] is not None
        assert isinstance(reading["status"], str)

    def test_latest_channel_name(self, client):
        # channel_name may be populated from live ThingSpeak meta when reachable
        r = client.get(f"{API}/thingspeak/latest", timeout=20)
        data = r.json()
        # Either None (fetch failed) or "SmartAQ Cloud" (live meta)
        assert "channel_name" in data

    def test_feeds_30(self, client):
        r = client.get(f"{API}/thingspeak/feeds", params={"results": 30}, timeout=25)
        assert r.status_code == 200
        data = r.json()
        assert data["source"] == "simulated"
        assert data["channel_id"] == "3355744"
        assert len(data["readings"]) == 30
        # Each reading has required fields
        first = data["readings"][0]
        assert "pm25" in first and first["pm25"] is not None
        assert "timestamp" in first

    def test_feeds_validation(self, client):
        r = client.get(f"{API}/thingspeak/feeds", params={"results": 0}, timeout=10)
        assert r.status_code == 422
        r = client.get(f"{API}/thingspeak/feeds", params={"results": 501}, timeout=10)
        assert r.status_code == 422


# -------- AQI EPA math --------
class TestAQICalculate:
    def test_pm25_45_5_unhealthy_sensitive(self, client):
        r = client.get(f"{API}/aqi/calculate", params={"pm25": 45.5}, timeout=10)
        assert r.status_code == 200
        d = r.json()
        assert d["category"] == "Unhealthy for Sensitive Groups"
        assert d["color"] == "#F59E0B"
        assert d["pollutant"] == "PM2.5"
        # EPA: ((150-101)/(55.4-35.5))*(45.5-35.5)+101 ≈ 125.6
        assert 124.5 <= d["aqi"] <= 126.5

    def test_pm25_5_good(self, client):
        r = client.get(f"{API}/aqi/calculate", params={"pm25": 5}, timeout=10)
        assert r.status_code == 200
        d = r.json()
        assert d["category"] == "Good"
        assert d["color"] == "#10B981"
        assert 0 <= d["aqi"] <= 50

    def test_pm25_200_very_unhealthy(self, client):
        r = client.get(f"{API}/aqi/calculate", params={"pm25": 200}, timeout=10)
        assert r.status_code == 200
        d = r.json()
        assert d["category"] == "Very Unhealthy"
        assert d["color"] == "#8B5CF6"
        assert 201 <= d["aqi"] <= 300

    def test_pm25_boundary_moderate(self, client):
        r = client.get(f"{API}/aqi/calculate", params={"pm25": 12}, timeout=10)
        d = r.json()
        assert d["category"] == "Good"
        assert d["aqi"] == 50.0

    def test_pm25_hazardous(self, client):
        r = client.get(f"{API}/aqi/calculate", params={"pm25": 300}, timeout=10)
        d = r.json()
        assert d["category"] == "Hazardous"
        assert d["color"] == "#9F1239"

    def test_pm25_negative_rejected(self, client):
        r = client.get(f"{API}/aqi/calculate", params={"pm25": -1}, timeout=10)
        assert r.status_code == 422

    def test_pm25_missing(self, client):
        r = client.get(f"{API}/aqi/calculate", timeout=10)
        assert r.status_code == 422


# -------- Status CRUD --------
class TestStatus:
    def test_create_and_list(self, client):
        payload = {"client_name": "TEST_backend_tester"}
        r = client.post(f"{API}/status", json=payload, timeout=15)
        assert r.status_code == 200
        created = r.json()
        assert created["client_name"] == "TEST_backend_tester"
        assert "id" in created and len(created["id"]) > 0
        assert "timestamp" in created
        created_id = created["id"]

        r2 = client.get(f"{API}/status", timeout=15)
        assert r2.status_code == 200
        items = r2.json()
        assert isinstance(items, list)
        assert any(it["id"] == created_id for it in items), "created status not found in list"
