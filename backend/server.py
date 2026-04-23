"""SmartAQ Cloud backend — FastAPI proxy for ThingSpeak + scientific AQI calculator."""
import os
import random
import logging
from pathlib import Path
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import httpx
from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# MongoDB (kept for status_checks compatibility)
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

THINGSPEAK_CHANNEL_ID = os.environ.get("THINGSPEAK_CHANNEL_ID", "")
THINGSPEAK_READ_KEY = os.environ.get("THINGSPEAK_READ_KEY", "")
THINGSPEAK_BASE = "https://api.thingspeak.com"

# ThingSpeak field mapping for SmartAQ Cloud channel
FIELD_MAP = {
    "field1": "pm1",
    "field2": "pm25",
    "field3": "pm10",
    "field4": "aqi",
    "field5": "co2",
    "field6": "temperature",
    "field7": "humidity",
    "field8": "status",
}

app = FastAPI(title="SmartAQ Cloud API")
api_router = APIRouter(prefix="/api")


# -------- Pydantic models --------
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: __import__("uuid").uuid4().hex)
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


class Reading(BaseModel):
    timestamp: str
    pm1: Optional[float] = None
    pm25: Optional[float] = None
    pm10: Optional[float] = None
    aqi: Optional[float] = None
    co2: Optional[float] = None
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    status: Optional[str] = None
    entry_id: Optional[int] = None


class LatestResponse(BaseModel):
    reading: Reading
    source: str  # "thingspeak" or "simulated"
    channel_id: str
    channel_name: Optional[str] = None


class FeedsResponse(BaseModel):
    readings: List[Reading]
    source: str
    channel_id: str


class AQIResponse(BaseModel):
    aqi: float
    category: str
    color: str
    health: str
    pollutant: str


# -------- Scientific AQI (EPA breakpoints for PM2.5, 24-hr avg; used instantaneously here) --------
PM25_BREAKPOINTS = [
    (0.0, 12.0, 0, 50, "Good", "#10B981",
     "Air quality is satisfactory. Ideal for outdoor activity."),
    (12.1, 35.4, 51, 100, "Moderate", "#84CC16",
     "Acceptable; unusually sensitive individuals should limit prolonged outdoor exertion."),
    (35.5, 55.4, 101, 150, "Unhealthy for Sensitive Groups", "#F59E0B",
     "Sensitive groups (children, elderly, respiratory conditions) should reduce prolonged outdoor exertion."),
    (55.5, 150.4, 151, 200, "Unhealthy", "#EF4444",
     "Everyone may begin to experience health effects. Limit outdoor activity."),
    (150.5, 250.4, 201, 300, "Very Unhealthy", "#8B5CF6",
     "Health alert: everyone may experience more serious effects. Avoid outdoor exertion."),
    (250.5, 500.4, 301, 500, "Hazardous", "#9F1239",
     "Health warning of emergency conditions. Remain indoors; use air purifiers."),
]


def calculate_aqi_pm25(pm25: float) -> AQIResponse:
    """Calculate AQI from PM2.5 using EPA linear interpolation formula."""
    if pm25 is None or pm25 < 0:
        return AQIResponse(aqi=0, category="Unknown", color="#64748B",
                           health="Sensor data unavailable.", pollutant="PM2.5")
    if pm25 > 500.4:
        pm25 = 500.4
    for c_low, c_high, i_low, i_high, category, color, health in PM25_BREAKPOINTS:
        if c_low <= pm25 <= c_high:
            aqi = ((i_high - i_low) / (c_high - c_low)) * (pm25 - c_low) + i_low
            return AQIResponse(aqi=round(aqi, 1), category=category, color=color,
                               health=health, pollutant="PM2.5")
    # Fallback
    return AQIResponse(aqi=500, category="Hazardous", color="#9F1239",
                       health="Extreme pollution. Stay indoors.", pollutant="PM2.5")


# -------- Simulated fallback data --------
_sim_base = {"pm1": 18.0, "pm25": 28.0, "pm10": 48.0, "co2": 680, "temperature": 26.5, "humidity": 52.0}


def _simulated_reading(offset_seconds: int = 0) -> Reading:
    seed = (datetime.now(timezone.utc).timestamp() + offset_seconds) / 180
    j = lambda amp: amp * (random.random() - 0.5)
    pm25 = max(5, _sim_base["pm25"] + 6 * (1 + 0.3 * (seed % 3)) + j(4))
    pm1 = max(2, _sim_base["pm1"] + 4 * (0.8 + 0.2 * (seed % 2)) + j(3))
    pm10 = max(8, _sim_base["pm10"] + 10 * (1 + 0.2 * (seed % 4)) + j(6))
    co2 = max(400, _sim_base["co2"] + 80 * (1 + 0.1 * (seed % 5)) + j(40))
    temp = _sim_base["temperature"] + j(1.5)
    hum = max(20, min(85, _sim_base["humidity"] + j(5)))
    aqi = calculate_aqi_pm25(pm25).aqi
    ts = (datetime.now(timezone.utc) - timedelta(seconds=offset_seconds)).isoformat()
    return Reading(
        timestamp=ts, pm1=round(pm1, 1), pm25=round(pm25, 1), pm10=round(pm10, 1),
        aqi=aqi, co2=round(co2, 0), temperature=round(temp, 1), humidity=round(hum, 1),
        status="ONLINE (SIM)", entry_id=None,
    )


def _parse_feed(entry: dict) -> Reading:
    def f(key):
        v = entry.get(key)
        if v is None or v == "":
            return None
        try:
            return float(v)
        except (ValueError, TypeError):
            return None
    return Reading(
        timestamp=entry.get("created_at", ""),
        pm1=f("field1"), pm25=f("field2"), pm10=f("field3"),
        aqi=f("field4"), co2=f("field5"),
        temperature=f("field6"), humidity=f("field7"),
        status=str(entry.get("field8") or "").strip() or "ONLINE",
        entry_id=entry.get("entry_id"),
    )


# -------- Routes --------
@api_router.get("/")
async def root():
    return {"service": "SmartAQ Cloud API", "status": "ok"}


@api_router.get("/thingspeak/latest", response_model=LatestResponse)
async def thingspeak_latest():
    """Return latest reading from ThingSpeak; fall back to simulated if empty/unreachable."""
    if not THINGSPEAK_CHANNEL_ID:
        return LatestResponse(reading=_simulated_reading(), source="simulated",
                              channel_id="", channel_name=None)
    url = f"{THINGSPEAK_BASE}/channels/{THINGSPEAK_CHANNEL_ID}/feeds.json"
    params = {"api_key": THINGSPEAK_READ_KEY, "results": 1}
    try:
        async with httpx.AsyncClient(timeout=8.0) as hc:
            r = await hc.get(url, params=params)
            r.raise_for_status()
            data = r.json()
        channel_name = (data.get("channel") or {}).get("name")
        feeds = data.get("feeds") or []
        if not feeds:
            return LatestResponse(reading=_simulated_reading(), source="simulated",
                                  channel_id=THINGSPEAK_CHANNEL_ID, channel_name=channel_name)
        reading = _parse_feed(feeds[-1])
        # Auto-fill AQI if missing
        if reading.aqi is None and reading.pm25 is not None:
            reading.aqi = calculate_aqi_pm25(reading.pm25).aqi
        return LatestResponse(reading=reading, source="thingspeak",
                              channel_id=THINGSPEAK_CHANNEL_ID, channel_name=channel_name)
    except Exception as e:
        logging.warning(f"ThingSpeak fetch failed: {e}")
        return LatestResponse(reading=_simulated_reading(), source="simulated",
                              channel_id=THINGSPEAK_CHANNEL_ID, channel_name=None)


@api_router.get("/thingspeak/feeds", response_model=FeedsResponse)
async def thingspeak_feeds(results: int = Query(60, ge=1, le=500)):
    """Return a history of readings from ThingSpeak; fall back to simulated series."""
    if not THINGSPEAK_CHANNEL_ID:
        sim = [_simulated_reading(offset_seconds=i * 120) for i in range(results, 0, -1)]
        return FeedsResponse(readings=sim, source="simulated", channel_id="")
    url = f"{THINGSPEAK_BASE}/channels/{THINGSPEAK_CHANNEL_ID}/feeds.json"
    params = {"api_key": THINGSPEAK_READ_KEY, "results": results}
    try:
        async with httpx.AsyncClient(timeout=10.0) as hc:
            r = await hc.get(url, params=params)
            r.raise_for_status()
            data = r.json()
        feeds = data.get("feeds") or []
        if not feeds:
            sim = [_simulated_reading(offset_seconds=i * 120) for i in range(results, 0, -1)]
            return FeedsResponse(readings=sim, source="simulated", channel_id=THINGSPEAK_CHANNEL_ID)
        readings = []
        for entry in feeds:
            reading = _parse_feed(entry)
            if reading.aqi is None and reading.pm25 is not None:
                reading.aqi = calculate_aqi_pm25(reading.pm25).aqi
            readings.append(reading)
        return FeedsResponse(readings=readings, source="thingspeak", channel_id=THINGSPEAK_CHANNEL_ID)
    except Exception as e:
        logging.warning(f"ThingSpeak feeds fetch failed: {e}")
        sim = [_simulated_reading(offset_seconds=i * 120) for i in range(results, 0, -1)]
        return FeedsResponse(readings=sim, source="simulated", channel_id=THINGSPEAK_CHANNEL_ID)


@api_router.get("/aqi/calculate", response_model=AQIResponse)
async def aqi_calculate(pm25: float = Query(..., ge=0, le=1000)):
    return calculate_aqi_pm25(pm25)


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(payload: StatusCheckCreate):
    obj = StatusCheck(**payload.model_dump())
    doc = obj.model_dump()
    doc["timestamp"] = doc["timestamp"].isoformat()
    await db.status_checks.insert_one(doc)
    return obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    items = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for it in items:
        if isinstance(it.get("timestamp"), str):
            it["timestamp"] = datetime.fromisoformat(it["timestamp"])
    return items


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
