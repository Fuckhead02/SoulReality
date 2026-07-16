import { Router } from "express";
import { calculateNatalChart, calculateCurrentTransits, parseBirthDate, formatNatalSummary } from "../../services/astrologyEngine";

const router = Router();

router.post("/astrology/chart", async (req, res) => {
  const { birthDate, birthTime, birthLat, birthLng } = req.body as {
    birthDate?: string;
    birthTime?: string;
    birthLat?: number;
    birthLng?: number;
  };

  if (!birthDate) {
    res.status(400).json({ error: "birthDate is required (YYYY-MM-DD)" });
    return;
  }

  const birthData = parseBirthDate(birthDate, birthTime);
  if (!birthData) {
    res.status(400).json({ error: "Invalid birth date format" });
    return;
  }

  if (birthLat !== undefined && birthLng !== undefined) {
    birthData.latitude = birthLat;
    birthData.longitude = birthLng;
  }

  const chart = calculateNatalChart(birthData);
  const transits = calculateCurrentTransits(chart);
  const summary = formatNatalSummary(chart);

  res.json({ chart, transits, summary });
});

router.get("/astrology/moon", (_req, res) => {
  const now = new Date();
  const jd = 2451545.0 + (now.getTime() / 86400000 - 10957.5);
  const T = (jd - 2451545.0) / 36525;

  const L1 = ((218.3165 + 481267.8813 * T) % 360 + 360) % 360;
  const M = ((357.5291 + 35999.0503 * T) % 360 + 360) % 360;
  const M1 = ((134.9634 + 477198.8676 * T) % 360 + 360) % 360;
  const D = ((297.8502 + 445267.1115 * T) % 360 + 360) % 360;
  const F = ((93.2721 + 483202.0175 * T) % 360 + 360) % 360;

  const toRad = (d: number) => (d * Math.PI) / 180;
  const moonLon = ((L1
    + 6.2888 * Math.sin(toRad(M1))
    + 1.2740 * Math.sin(toRad(2 * D - M1))
    + 0.6583 * Math.sin(toRad(2 * D))
    + 0.2136 * Math.sin(toRad(2 * M1))
    - 0.1851 * Math.sin(toRad(M))
    - 0.1143 * Math.sin(toRad(2 * F))) % 360 + 360) % 360;

  const L0s = ((280.46646 + 36000.76983 * T) % 360 + 360) % 360;
  const Ms = ((357.52911 + 35999.05029 * T) % 360 + 360) % 360;
  const C = 1.914602 * Math.sin(toRad(Ms)) + 0.019993 * Math.sin(2 * toRad(Ms));
  const sunLon = ((L0s + C) % 360 + 360) % 360;

  const angle = ((moonLon - sunLon) % 360 + 360) % 360;
  const illumination = Math.round((1 - Math.cos(toRad(angle))) / 2 * 100);

  const phases = [
    { name: "New Moon", emoji: "🌑", min: 0, max: 22.5 },
    { name: "Waxing Crescent", emoji: "🌒", min: 22.5, max: 67.5 },
    { name: "First Quarter", emoji: "🌓", min: 67.5, max: 112.5 },
    { name: "Waxing Gibbous", emoji: "🌔", min: 112.5, max: 157.5 },
    { name: "Full Moon", emoji: "🌕", min: 157.5, max: 202.5 },
    { name: "Waning Gibbous", emoji: "🌖", min: 202.5, max: 247.5 },
    { name: "Last Quarter", emoji: "🌗", min: 247.5, max: 292.5 },
    { name: "Waning Crescent", emoji: "🌘", min: 292.5, max: 360 },
  ];
  const phase = phases.find((p) => angle >= p.min && angle < p.max) ?? phases[0];

  const signs = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
  const moonSign = signs[Math.floor(moonLon / 30)];

  res.json({ phase, illumination, moonSign, moonLongitude: Math.round(moonLon * 10) / 10 });
});

export default router;
