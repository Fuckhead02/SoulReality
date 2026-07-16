/**
 * SoulMirror Astrological Intelligence Engine
 * Pure TypeScript astronomical calculations based on Jean Meeus
 * "Astronomical Algorithms" (2nd Edition)
 * Accuracy: ~1-2 degrees — sufficient for astrological interpretation
 */

export interface PlanetPosition {
  name: string;
  symbol: string;
  longitude: number;
  sign: string;
  signDegree: number;
  house: number;
  retrograde: boolean;
}

export interface HouseCusp {
  house: number;
  sign: string;
  degree: number;
  longitude: number;
}

export interface Aspect {
  planet1: string;
  planet2: string;
  aspect: string;
  symbol: string;
  angle: number;
  orb: number;
  nature: "harmonious" | "challenging" | "neutral" | "adjustment";
}

export interface NatalChart {
  planets: PlanetPosition[];
  ascendant: { sign: string; degree: number; longitude: number } | null;
  midheaven: { sign: string; degree: number; longitude: number } | null;
  houses: HouseCusp[];
  aspects: Aspect[];
  moonPhase: { name: string; emoji: string; illumination: number };
  generatedAt: string;
}

export interface TransitData {
  current: PlanetPosition[];
  activeTransits: Array<{
    transitPlanet: string;
    natalPlanet: string;
    aspect: string;
    symbol: string;
    orb: number;
    nature: string;
    exactDate: string | null;
  }>;
  moonPhase: { name: string; emoji: string; illumination: number };
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

const PLANET_SYMBOLS: Record<string, string> = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂",
  Jupiter: "♃", Saturn: "♄", Uranus: "♅", Neptune: "♆", Pluto: "♇",
};

const ASPECT_DEFS = [
  { name: "Conjunction", angle: 0, orb: 8, nature: "neutral" as const, symbol: "☌" },
  { name: "Opposition", angle: 180, orb: 8, nature: "challenging" as const, symbol: "☍" },
  { name: "Trine", angle: 120, orb: 8, nature: "harmonious" as const, symbol: "△" },
  { name: "Square", angle: 90, orb: 7, nature: "challenging" as const, symbol: "□" },
  { name: "Sextile", angle: 60, orb: 6, nature: "harmonious" as const, symbol: "⚹" },
  { name: "Quincunx", angle: 150, orb: 3, nature: "adjustment" as const, symbol: "⚻" },
  { name: "Semisextile", angle: 30, orb: 2, nature: "neutral" as const, symbol: "⚺" },
];

// Planetary orbital elements at J2000.0
// [L0 (deg), L1 (deg/century), a (AU), e, i (deg), Omega (deg), omega (deg)]
const ORBITAL_ELEMENTS: Record<string, { L0: number; L1: number; a: number; e: number; i: number; Om: number; om: number }> = {
  Mercury: { L0: 252.25084, L1: 149474.07159, a: 0.38710, e: 0.20563, i: 7.00497, Om: 48.33167, om: 77.45645 },
  Venus:   { L0: 181.97973, L1: 58519.21191, a: 0.72333, e: 0.00677, i: 3.39467, Om: 76.67992, om: 131.56370 },
  Earth:   { L0: 100.46435, L1: 36000.76983, a: 1.00000, e: 0.01671, i: 0.00005, Om: -11.26064, om: 102.93735 },
  Mars:    { L0: 355.43327, L1: 19141.69745, a: 1.52366, e: 0.09340, i: 1.84973, Om: 49.55809, om: 336.06023 },
  Jupiter: { L0: 34.35148,  L1: 3036.30236,  a: 5.20256, e: 0.04849, i: 1.30326, Om: 100.55615, om: 14.75385 },
  Saturn:  { L0: 50.07747,  L1: 1223.50972,  a: 9.53703, e: 0.05551, i: 2.48887, Om: 113.71504, om: 92.43194 },
  Uranus:  { L0: 314.05500, L1: 429.27011,   a: 19.19139, e: 0.04630, i: 0.77320, Om: 74.00594, om: 170.96424 },
  Neptune: { L0: 304.34880, L1: 219.45758,   a: 30.06907, e: 0.00899, i: 1.77004, Om: 131.78406, om: 44.97135 },
  Pluto:   { L0: 238.95850, L1: 145.18044,   a: 39.48168, e: 0.24880, i: 17.14175, Om: 110.30347, om: 224.06676 },
};

// ─── Core Math ────────────────────────────────────────────────────────────────

function toRad(deg: number): number { return (deg * Math.PI) / 180; }
function toDeg(rad: number): number { return (rad * 180) / Math.PI; }
function norm360(deg: number): number { return ((deg % 360) + 360) % 360; }

function toJulianDay(year: number, month: number, day: number, hour = 12.0): number {
  if (month <= 2) { year -= 1; month += 12; }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + hour / 24 + B - 1524.5;
}

// Julian Centuries since J2000.0
function julianCenturies(jd: number): number {
  return (jd - 2451545.0) / 36525.0;
}

// ─── Mean Anomaly & Eccentric Anomaly ─────────────────────────────────────────

function solveKeplerEquation(M: number, e: number): number {
  // Iterative solution for eccentric anomaly E
  const Mrad = toRad(M);
  let E = Mrad;
  for (let i = 0; i < 50; i++) {
    const dE = (Mrad + e * Math.sin(E) - E) / (1 - e * Math.cos(E));
    E += dE;
    if (Math.abs(dE) < 1e-10) break;
  }
  return E;
}

function trueAnomaly(M: number, e: number): number {
  const E = solveKeplerEquation(M, e);
  const nu = 2 * Math.atan2(
    Math.sqrt(1 + e) * Math.sin(E / 2),
    Math.sqrt(1 - e) * Math.cos(E / 2),
  );
  return toDeg(nu);
}

// ─── Heliocentric Position ────────────────────────────────────────────────────

function heliocentricPosition(planet: string, T: number): { lon: number; lat: number; r: number } {
  const el = ORBITAL_ELEMENTS[planet];
  if (!el) throw new Error(`Unknown planet: ${planet}`);

  const L = norm360(el.L0 + el.L1 * T);
  const M = norm360(L - el.om);
  const nu = trueAnomaly(M, el.e);
  const omega_bar = norm360(el.om - el.Om); // argument of perihelion relative to node
  const u = norm360(nu + omega_bar); // argument of latitude

  const r = el.a * (1 - el.e * el.e) / (1 + el.e * Math.cos(toRad(nu)));
  const Om = toRad(norm360(el.Om));
  const i = toRad(el.i);

  // Heliocentric ecliptic coordinates
  const x = r * (Math.cos(Om) * Math.cos(toRad(u)) - Math.sin(Om) * Math.sin(toRad(u)) * Math.cos(i));
  const y = r * (Math.sin(Om) * Math.cos(toRad(u)) + Math.cos(Om) * Math.sin(toRad(u)) * Math.cos(i));
  const z = r * Math.sin(toRad(u)) * Math.sin(i);

  const lon = norm360(toDeg(Math.atan2(y, x)));
  const lat = toDeg(Math.atan2(z, Math.sqrt(x * x + y * y)));

  return { lon, lat, r };
}

// ─── Geocentric Ecliptic Longitude ───────────────────────────────────────────

function geocentricLongitude(planet: string, T: number): { longitude: number; retrograde: boolean } {
  const earth = heliocentricPosition("Earth", T);
  const p = heliocentricPosition(planet, T);

  // Convert to rectangular coordinates
  const Ex = earth.r * Math.cos(toRad(earth.lon));
  const Ey = earth.r * Math.sin(toRad(earth.lon));

  const Px = p.r * Math.cos(toRad(p.lat)) * Math.cos(toRad(p.lon));
  const Py = p.r * Math.cos(toRad(p.lat)) * Math.sin(toRad(p.lon));

  const dx = Px - Ex;
  const dy = Py - Ey;

  const lon = norm360(toDeg(Math.atan2(dy, dx)));

  // Check retrograde by comparing with yesterday
  const T2 = T - 1 / 36525;
  const earth2 = heliocentricPosition("Earth", T2);
  const p2 = heliocentricPosition(planet, T2);
  const Ex2 = earth2.r * Math.cos(toRad(earth2.lon));
  const Ey2 = earth2.r * Math.sin(toRad(earth2.lon));
  const Px2 = p2.r * Math.cos(toRad(p2.lat)) * Math.cos(toRad(p2.lon));
  const Py2 = p2.r * Math.cos(toRad(p2.lat)) * Math.sin(toRad(p2.lon));
  const lon2 = norm360(toDeg(Math.atan2(Py2 - Ey2, Px2 - Ex2)));

  let diff = norm360(lon - lon2);
  if (diff > 180) diff -= 360;
  const retrograde = diff < 0;

  return { longitude: lon, retrograde };
}

// ─── Sun Position ─────────────────────────────────────────────────────────────

function sunLongitude(T: number): number {
  const L0 = norm360(280.46646 + 36000.76983 * T);
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mrad = toRad(M);
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  const sunTrue = L0 + C;
  // Apparent longitude (nutation correction, simplified)
  const omega = norm360(125.04 - 1934.136 * T);
  return norm360(sunTrue - 0.00569 - 0.00478 * Math.sin(toRad(omega)));
}

// ─── Moon Position ────────────────────────────────────────────────────────────

function moonLongitude(T: number): { longitude: number } {
  const L1 = norm360(218.3165 + 481267.8813 * T);
  const M  = norm360(357.5291 + 35999.0503 * T);
  const M1 = norm360(134.9634 + 477198.8676 * T);
  const D  = norm360(297.8502 + 445267.1115 * T);
  const F  = norm360(93.2721 + 483202.0175 * T);

  const lon = L1
    + 6.2888 * Math.sin(toRad(M1))
    + 1.2740 * Math.sin(toRad(2 * D - M1))
    + 0.6583 * Math.sin(toRad(2 * D))
    + 0.2136 * Math.sin(toRad(2 * M1))
    - 0.1851 * Math.sin(toRad(M))
    - 0.1143 * Math.sin(toRad(2 * F))
    + 0.0588 * Math.sin(toRad(2 * D - 2 * M1))
    + 0.0572 * Math.sin(toRad(2 * D - M - M1))
    + 0.0533 * Math.sin(toRad(2 * D + M1));

  return { longitude: norm360(lon) };
}

// ─── Moon Phase ───────────────────────────────────────────────────────────────

function getMoonPhase(jd: number): { name: string; emoji: string; illumination: number } {
  const T = julianCenturies(jd);
  const sunLon = sunLongitude(T);
  const moonLon = moonLongitude(T).longitude;

  let angle = norm360(moonLon - sunLon);
  const illumination = (1 - Math.cos(toRad(angle))) / 2;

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
  return { name: phase.name, emoji: phase.emoji, illumination: Math.round(illumination * 100) };
}

// ─── Obliquity of Ecliptic ────────────────────────────────────────────────────

function obliquity(T: number): number {
  return 23.439291111 - 0.013004167 * T - 1.638889e-7 * T * T + 5.036111e-7 * T * T * T;
}

// ─── Sidereal Time & Ascendant ────────────────────────────────────────────────

function greenwichSiderealTime(jd: number): number {
  const T = julianCenturies(jd);
  const GMST = 280.46061837 + 360.98564736629 * (jd - 2451545.0)
    + 0.000387933 * T * T - T * T * T / 38710000;
  return norm360(GMST);
}

function localSiderealTime(jd: number, longitudeDeg: number): number {
  return norm360(greenwichSiderealTime(jd) + longitudeDeg);
}

function ascendantLongitude(lst: number, latDeg: number, eps: number): number {
  const lstRad = toRad(lst);
  const latRad = toRad(latDeg);
  const epsRad = toRad(eps);
  const ramc = lstRad;
  const asc = Math.atan2(
    Math.cos(ramc),
    -(Math.sin(ramc) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad)),
  );
  return norm360(toDeg(asc));
}

function midheavenLongitude(lst: number, eps: number): number {
  const lstRad = toRad(lst);
  const epsRad = toRad(eps);
  const mc = Math.atan2(Math.tan(lstRad), Math.cos(epsRad));
  let mcDeg = toDeg(mc);
  if (Math.sin(lstRad) < 0) mcDeg += 180;
  return norm360(mcDeg);
}

// ─── Whole Sign Houses ────────────────────────────────────────────────────────

function wholeSignHouses(ascendantLon: number): HouseCusp[] {
  const ascSign = Math.floor(ascendantLon / 30);
  return Array.from({ length: 12 }, (_, i) => {
    const signIdx = (ascSign + i) % 12;
    const longitude = signIdx * 30;
    return { house: i + 1, sign: ZODIAC_SIGNS[signIdx], degree: 0, longitude };
  });
}

function getHouseForLongitude(longitude: number, houses: HouseCusp[]): number {
  for (let i = 0; i < 12; i++) {
    const hStart = houses[i].longitude;
    const hEnd = houses[(i + 1) % 12].longitude;
    const lon = norm360(longitude);
    if (hEnd > hStart) {
      if (lon >= hStart && lon < hEnd) return houses[i].house;
    } else {
      // Wraps around 0°
      if (lon >= hStart || lon < hEnd) return houses[i].house;
    }
  }
  return 1;
}

// ─── Aspect Detection ─────────────────────────────────────────────────────────

function findAspects(planets: PlanetPosition[]): Aspect[] {
  const aspects: Aspect[] = [];

  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const p1 = planets[i];
      const p2 = planets[j];

      let diff = Math.abs(p1.longitude - p2.longitude);
      if (diff > 180) diff = 360 - diff;

      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(diff - def.angle);
        if (orb <= def.orb) {
          aspects.push({
            planet1: p1.name,
            planet2: p2.name,
            aspect: def.name,
            symbol: def.symbol,
            angle: def.angle,
            orb: Math.round(orb * 10) / 10,
            nature: def.nature,
          });
          break; // only closest aspect per pair
        }
      }
    }
  }

  return aspects.sort((a, b) => a.orb - b.orb);
}

// ─── Sign & Degree Helpers ────────────────────────────────────────────────────

function longitudeToSign(longitude: number): string {
  return ZODIAC_SIGNS[Math.floor(norm360(longitude) / 30)];
}

function longitudeToSignDegree(longitude: number): number {
  return norm360(longitude) % 30;
}

// ─── Main Engine ──────────────────────────────────────────────────────────────

export interface BirthData {
  year: number;
  month: number;
  day: number;
  hour?: number;
  minute?: number;
  latitude?: number;
  longitude?: number;
}

export function calculateNatalChart(birth: BirthData): NatalChart {
  const hour = birth.hour ?? 12;
  const minute = birth.minute ?? 0;
  const jd = toJulianDay(birth.year, birth.month, birth.day, hour + minute / 60);
  const T = julianCenturies(jd);
  const eps = obliquity(T);

  // Sun & Moon
  const sunLon = sunLongitude(T);
  const moonLon = moonLongitude(T).longitude;

  // Outer planets
  const planetNames = ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"] as const;

  const rawPlanets: Array<{ name: string; longitude: number; retrograde: boolean }> = [
    { name: "Sun", longitude: sunLon, retrograde: false },
    { name: "Moon", longitude: moonLon, retrograde: false },
  ];

  for (const name of planetNames) {
    try {
      const { longitude, retrograde } = geocentricLongitude(name, T);
      rawPlanets.push({ name, longitude, retrograde });
    } catch {
      // skip if calculation fails
    }
  }

  // Ascendant & houses
  let ascendant: NatalChart["ascendant"] = null;
  let midheaven: NatalChart["midheaven"] = null;
  let houses: HouseCusp[] = [];

  const hasBirthTime = birth.hour !== undefined;
  const hasBirthPlace = birth.latitude !== undefined && birth.longitude !== undefined;

  if (hasBirthTime && hasBirthPlace) {
    const lst = localSiderealTime(jd, birth.longitude!);
    const ascLon = ascendantLongitude(lst, birth.latitude!, eps);
    const mcLon = midheavenLongitude(lst, eps);
    houses = wholeSignHouses(ascLon);
    ascendant = {
      sign: longitudeToSign(ascLon),
      degree: Math.round(longitudeToSignDegree(ascLon) * 10) / 10,
      longitude: ascLon,
    };
    midheaven = {
      sign: longitudeToSign(mcLon),
      degree: Math.round(longitudeToSignDegree(mcLon) * 10) / 10,
      longitude: mcLon,
    };
  } else if (hasBirthTime) {
    // No location — use default houses based on sun position
    houses = wholeSignHouses(sunLon);
  } else {
    houses = wholeSignHouses(sunLon);
  }

  const planets: PlanetPosition[] = rawPlanets.map((p) => ({
    name: p.name,
    symbol: PLANET_SYMBOLS[p.name] ?? "✦",
    longitude: Math.round(p.longitude * 10) / 10,
    sign: longitudeToSign(p.longitude),
    signDegree: Math.round(longitudeToSignDegree(p.longitude) * 10) / 10,
    house: getHouseForLongitude(p.longitude, houses),
    retrograde: p.retrograde,
  }));

  const aspects = findAspects(planets);
  const moonPhase = getMoonPhase(jd);

  return { planets, ascendant, midheaven, houses, aspects, moonPhase, generatedAt: new Date().toISOString() };
}

export function calculateCurrentTransits(natalChart: NatalChart): TransitData {
  const now = new Date();
  const jd = toJulianDay(now.getFullYear(), now.getMonth() + 1, now.getDate(), now.getHours() + now.getMinutes() / 60);
  const T = julianCenturies(jd);

  // Current planet positions
  const sunLon = sunLongitude(T);
  const moonLon = moonLongitude(T).longitude;
  const moonPhase = getMoonPhase(jd);

  const currentRaw: Array<{ name: string; longitude: number; retrograde: boolean }> = [
    { name: "Sun", longitude: sunLon, retrograde: false },
    { name: "Moon", longitude: moonLon, retrograde: false },
  ];

  for (const name of ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"] as const) {
    try {
      const { longitude, retrograde } = geocentricLongitude(name, T);
      currentRaw.push({ name, longitude, retrograde });
    } catch { /* skip */ }
  }

  const current: PlanetPosition[] = currentRaw.map((p) => ({
    name: p.name,
    symbol: PLANET_SYMBOLS[p.name] ?? "✦",
    longitude: Math.round(p.longitude * 10) / 10,
    sign: longitudeToSign(p.longitude),
    signDegree: Math.round(longitudeToSignDegree(p.longitude) * 10) / 10,
    house: 1,
    retrograde: p.retrograde,
  }));

  // Find aspects between current planets and natal planets
  const activeTransits: TransitData["activeTransits"] = [];

  for (const transit of current) {
    for (const natal of natalChart.planets) {
      let diff = Math.abs(transit.longitude - natal.longitude);
      if (diff > 180) diff = 360 - diff;

      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(diff - def.angle);
        if (orb <= def.orb) {
          activeTransits.push({
            transitPlanet: transit.name,
            natalPlanet: natal.name,
            aspect: def.name,
            symbol: def.symbol,
            orb: Math.round(orb * 10) / 10,
            nature: def.nature,
            exactDate: null,
          });
          break;
        }
      }
    }
  }

  // Sort: tighter orbs first, major aspects first
  activeTransits.sort((a, b) => a.orb - b.orb);

  return { current, activeTransits: activeTransits.slice(0, 12), moonPhase };
}

export function parseBirthDate(dateStr: string, timeStr?: string): BirthData | null {
  try {
    const [year, month, day] = dateStr.split("-").map(Number);
    if (!year || !month || !day) return null;
    const result: BirthData = { year, month, day };
    if (timeStr) {
      const [h, m] = timeStr.split(":").map(Number);
      result.hour = h ?? 12;
      result.minute = m ?? 0;
    }
    return result;
  } catch {
    return null;
  }
}

export function formatNatalSummary(chart: NatalChart): string {
  const sun = chart.planets.find((p) => p.name === "Sun");
  const moon = chart.planets.find((p) => p.name === "Moon");
  const asc = chart.ascendant;

  let summary = "";
  if (sun) summary += `Sun in ${sun.sign} (${sun.signDegree.toFixed(1)}°, House ${sun.house})`;
  if (moon) summary += `, Moon in ${moon.sign} (${moon.signDegree.toFixed(1)}°, House ${moon.house})`;
  if (asc) summary += `, Ascendant in ${asc.sign} (${asc.degree.toFixed(1)}°)`;

  const retrograde = chart.planets.filter((p) => p.retrograde).map((p) => p.name);
  if (retrograde.length > 0) summary += `. Retrograde: ${retrograde.join(", ")}`;

  const majorAspects = chart.aspects.slice(0, 5);
  if (majorAspects.length > 0) {
    summary += `. Key aspects: ` + majorAspects.map((a) => `${a.planet1} ${a.symbol} ${a.planet2} (orb ${a.orb}°)`).join(", ");
  }

  return summary;
}
