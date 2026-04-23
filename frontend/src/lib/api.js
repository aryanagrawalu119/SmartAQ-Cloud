import { useEffect, useState } from "react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export function useLatestReading(intervalMs = 15000) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    const fetchLatest = async () => {
      try {
        const res = await axios.get(`${API}/thingspeak/latest`);
        if (mounted) {
          setData(res.data);
          setError(null);
        }
      } catch (e) {
        if (mounted) setError(e.message);
      }
    };
    fetchLatest();
    const id = setInterval(fetchLatest, intervalMs);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [intervalMs]);

  return { data, error };
}

export function useHistory(results = 60, intervalMs = 60000) {
  const [readings, setReadings] = useState([]);
  const [source, setSource] = useState("loading");

  useEffect(() => {
    let mounted = true;
    const fetchFeeds = async () => {
      try {
        const res = await axios.get(`${API}/thingspeak/feeds?results=${results}`);
        if (mounted) {
          setReadings(res.data.readings || []);
          setSource(res.data.source);
        }
      } catch (_) {
        /* handled by latest */
      }
    };
    fetchFeeds();
    const id = setInterval(fetchFeeds, intervalMs);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [results, intervalMs]);

  return { readings, source };
}

export function calculateAQI(pm25) {
  if (pm25 === null || pm25 === undefined || pm25 < 0) {
    return { aqi: 0, category: "Unknown", color: "#64748B", health: "Sensor data unavailable." };
  }
  const bp = [
    [0.0, 12.0, 0, 50, "Good", "#10B981",
      "Air quality is satisfactory. Ideal for outdoor activity."],
    [12.1, 35.4, 51, 100, "Moderate", "#84CC16",
      "Acceptable; unusually sensitive individuals should limit prolonged outdoor exertion."],
    [35.5, 55.4, 101, 150, "Unhealthy for Sensitive Groups", "#F59E0B",
      "Sensitive groups should reduce prolonged outdoor exertion."],
    [55.5, 150.4, 151, 200, "Unhealthy", "#EF4444",
      "Everyone may begin to experience health effects. Limit outdoor activity."],
    [150.5, 250.4, 201, 300, "Very Unhealthy", "#8B5CF6",
      "Health alert: avoid outdoor exertion."],
    [250.5, 500.4, 301, 500, "Hazardous", "#9F1239",
      "Health warning: remain indoors, use air purifiers."],
  ];
  const x = Math.min(pm25, 500.4);
  for (const [cL, cH, iL, iH, cat, color, health] of bp) {
    if (x >= cL && x <= cH) {
      const aqi = ((iH - iL) / (cH - cL)) * (x - cL) + iL;
      return { aqi: Math.round(aqi * 10) / 10, category: cat, color, health };
    }
  }
  return { aqi: 500, category: "Hazardous", color: "#9F1239", health: "Extreme pollution." };
}
