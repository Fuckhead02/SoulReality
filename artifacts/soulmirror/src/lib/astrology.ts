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

export interface AstrologyChartResponse {
  chart: NatalChart;
  transits: TransitData;
  summary: string;
}

export const ELEMENT_COLORS: Record<string, string> = {
  fire: "rgba(255,100,40,0.18)",
  earth: "rgba(139,105,60,0.18)",
  air: "rgba(212,175,55,0.18)",
  water: "rgba(60,130,220,0.18)",
};

export const SIGN_ELEMENTS: Record<string, string> = {
  Aries: "fire", Leo: "fire", Sagittarius: "fire",
  Taurus: "earth", Virgo: "earth", Capricorn: "earth",
  Gemini: "air", Libra: "air", Aquarius: "air",
  Cancer: "water", Scorpio: "water", Pisces: "water",
};

export const SIGN_SYMBOLS: Record<string, string> = {
  Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋",
  Leo: "♌", Virgo: "♍", Libra: "♎", Scorpio: "♏",
  Sagittarius: "♐", Capricorn: "♑", Aquarius: "♒", Pisces: "♓",
};

export const ZODIAC_SIGNS = [
  "Aries","Taurus","Gemini","Cancer","Leo","Virgo",
  "Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces",
];

export const ASPECT_COLORS: Record<string, string> = {
  Conjunction: "rgba(212,175,55,0.7)",
  Trine: "rgba(60,200,100,0.5)",
  Sextile: "rgba(100,180,255,0.5)",
  Square: "rgba(220,70,70,0.5)",
  Opposition: "rgba(255,120,60,0.5)",
  Quincunx: "rgba(180,100,220,0.4)",
  Semisextile: "rgba(150,150,150,0.35)",
};

export const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export async function fetchAstrologyChart(
  birthDate: string,
  birthTime?: string,
  birthLat?: number,
  birthLng?: number,
): Promise<AstrologyChartResponse> {
  const res = await fetch(`${BASE}/api/astrology/chart`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ birthDate, birthTime, birthLat, birthLng }),
  });
  if (!res.ok) throw new Error("Failed to calculate chart");
  return res.json();
}
