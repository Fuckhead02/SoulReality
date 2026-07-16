/** Per-chamber animated background scenes.
 *
 * Every route (and every chat guide) maps to a "scene": a color palette plus
 * a particle "motif" (how the ambient animation behaves). Dark mode renders
 * a night/cosmic version, light mode renders a distinct daytime version
 * (warm sky + sun glow) — not just a recolor, a different mood per chamber.
 */

export type Motif = "stars" | "embers" | "leaves" | "waves";

export type RGB = [number, number, number];

export interface NebulaBlob {
  cx: number; cy: number; r: number; dx: number; dy: number; spd: number;
  color: RGB; a: number; da: number; as: number;
}

export interface SceneVariant {
  bg: string;
  nebulas: NebulaBlob[];
  particleColors: string[];
  glowTop: RGB;
  glowBottom: RGB;
  /** Soft radial accent — a moon glow at night, a sun glow by day. */
  orb: { color: RGB; x: number; y: number; r: number; a: number };
}

export interface SceneDef {
  motif: Motif;
  dark: SceneVariant;
  light: SceneVariant;
}

function nb(cx: number, cy: number, r: number, color: RGB, a: number, spd = 0.17): NebulaBlob {
  return { cx, cy, r, dx: 0.05, dy: 0.045, spd, color, a, da: a * 0.4, as: 0.24 };
}

export const SCENES: Record<string, SceneDef> = {
  // Great Hall — the main menu. Deep cosmic night / soft dawn sky.
  home: {
    motif: "stars",
    dark: {
      bg: "#070617",
      nebulas: [nb(0.16, 0.4, 0.48, [88, 12, 168], 0.15), nb(0.82, 0.27, 0.42, [175, 12, 115], 0.11, 0.2), nb(0.5, 0.78, 0.36, [18, 52, 175], 0.1, 0.11)],
      particleColors: ["#ffffff", "#c4b5fd", "#93c5fd", "#fde68a", "#f9a8d4", "#a5f3fc"],
      glowTop: [72, 200, 165], glowBottom: [45, 105, 225],
      orb: { color: [230, 225, 255], x: 0.8, y: 0.16, r: 0.05, a: 0.12 },
    },
    light: {
      bg: "#f5f1fb",
      nebulas: [nb(0.16, 0.4, 0.48, [196, 181, 253], 0.35), nb(0.82, 0.27, 0.42, [244, 200, 220], 0.28, 0.2), nb(0.5, 0.78, 0.36, [180, 205, 245], 0.26, 0.11)],
      particleColors: ["#8b7fc7", "#a78bfa", "#7ba7db", "#c9a94a", "#c77aa0", "#5fb3ad"],
      glowTop: [150, 220, 200], glowBottom: [140, 180, 230],
      orb: { color: [255, 244, 214], x: 0.8, y: 0.14, r: 0.09, a: 0.55 },
    },
  },

  // Stoic Sage — marble halls, measured & still.
  stoic: {
    motif: "waves",
    dark: {
      bg: "#0a0d12",
      nebulas: [nb(0.2, 0.3, 0.4, [60, 75, 95], 0.14), nb(0.75, 0.6, 0.4, [40, 55, 70], 0.12, 0.12)],
      particleColors: ["#cbd5e1", "#94a3b8", "#64748b"],
      glowTop: [100, 120, 140], glowBottom: [40, 55, 75],
      orb: { color: [210, 220, 230], x: 0.5, y: 0.18, r: 0.045, a: 0.1 },
    },
    light: {
      bg: "#eef1f4",
      nebulas: [nb(0.2, 0.3, 0.4, [200, 210, 220], 0.4), nb(0.75, 0.6, 0.4, [180, 195, 210], 0.32, 0.12)],
      particleColors: ["#94a3b8", "#b6c2d1", "#7d8ba0"],
      glowTop: [225, 232, 238], glowBottom: [195, 210, 222],
      orb: { color: [255, 250, 235], x: 0.28, y: 0.16, r: 0.08, a: 0.5 },
    },
  },

  // Nurturing Mother — living forest, fireflies & pollen.
  nurturing: {
    motif: "leaves",
    dark: {
      bg: "#060f0b",
      nebulas: [nb(0.2, 0.35, 0.42, [16, 90, 55], 0.16), nb(0.78, 0.65, 0.4, [10, 60, 40], 0.13, 0.15)],
      particleColors: ["#86efac", "#4ade80", "#fde68a", "#bbf7d0"],
      glowTop: [80, 200, 130], glowBottom: [30, 90, 60],
      orb: { color: [200, 255, 210], x: 0.72, y: 0.2, r: 0.05, a: 0.12 },
    },
    light: {
      bg: "#f1f8ee",
      nebulas: [nb(0.2, 0.35, 0.42, [180, 230, 170], 0.4), nb(0.78, 0.65, 0.4, [220, 235, 180], 0.3, 0.15)],
      particleColors: ["#4d8b5c", "#7bb88f", "#d9c15a", "#9cc98a"],
      glowTop: [220, 240, 200], glowBottom: [200, 230, 190],
      orb: { color: [255, 250, 210], x: 0.75, y: 0.15, r: 0.09, a: 0.55 },
    },
  },

  // Bold Coach — fire, embers, momentum.
  coach: {
    motif: "embers",
    dark: {
      bg: "#140705",
      nebulas: [nb(0.25, 0.4, 0.45, [180, 60, 10], 0.16), nb(0.75, 0.7, 0.4, [140, 30, 10], 0.13, 0.19)],
      particleColors: ["#fb923c", "#f87171", "#fde68a", "#f97316"],
      glowTop: [230, 100, 40], glowBottom: [120, 30, 10],
      orb: { color: [255, 170, 90], x: 0.5, y: 0.85, r: 0.06, a: 0.14 },
    },
    light: {
      bg: "#fdf1e8",
      nebulas: [nb(0.25, 0.4, 0.45, [255, 190, 140], 0.42), nb(0.75, 0.7, 0.4, [255, 160, 120], 0.32, 0.19)],
      particleColors: ["#ea580c", "#f59e0b", "#fb7185", "#f97316"],
      glowTop: [255, 210, 160], glowBottom: [255, 180, 130],
      orb: { color: [255, 220, 150], x: 0.5, y: 0.14, r: 0.11, a: 0.6 },
    },
  },

  // Cosmic Astrologer — zodiac night sky / clear noon sky.
  astrologer: {
    motif: "stars",
    dark: {
      bg: "#080619",
      nebulas: [nb(0.18, 0.32, 0.46, [90, 40, 190], 0.17), nb(0.8, 0.3, 0.42, [40, 70, 190], 0.13, 0.2), nb(0.55, 0.8, 0.36, [140, 20, 130], 0.1, 0.12)],
      particleColors: ["#c4b5fd", "#93c5fd", "#e9d5ff", "#a5f3fc"],
      glowTop: [140, 110, 230], glowBottom: [60, 90, 200],
      orb: { color: [210, 220, 255], x: 0.22, y: 0.18, r: 0.055, a: 0.14 },
    },
    light: {
      bg: "#eef1fc",
      nebulas: [nb(0.18, 0.32, 0.46, [200, 190, 250], 0.4), nb(0.8, 0.3, 0.42, [180, 200, 250], 0.3, 0.2), nb(0.55, 0.8, 0.36, [230, 190, 240], 0.26, 0.12)],
      particleColors: ["#8b7fc7", "#6f95d6", "#b98fd6", "#5fb3ad"],
      glowTop: [210, 220, 250], glowBottom: [200, 215, 250],
      orb: { color: [255, 248, 220], x: 0.78, y: 0.15, r: 0.09, a: 0.5 },
    },
  },

  // Shadow Alchemist — crimson embers in the dark, smoky rose by day.
  alchemist: {
    motif: "embers",
    dark: {
      bg: "#0c0407",
      nebulas: [nb(0.22, 0.35, 0.44, [150, 10, 40], 0.16), nb(0.78, 0.65, 0.4, [90, 5, 30], 0.12, 0.15)],
      particleColors: ["#f43f5e", "#fb7185", "#7f1d1d", "#e11d48"],
      glowTop: [150, 20, 60], glowBottom: [50, 5, 20],
      orb: { color: [200, 60, 90], x: 0.5, y: 0.82, r: 0.05, a: 0.1 },
    },
    light: {
      bg: "#f8ecee",
      nebulas: [nb(0.22, 0.35, 0.44, [235, 175, 185], 0.38), nb(0.78, 0.65, 0.4, [220, 150, 165], 0.28, 0.15)],
      particleColors: ["#be123c", "#e11d48", "#9f1239", "#fb7185"],
      glowTop: [240, 205, 210], glowBottom: [225, 185, 195],
      orb: { color: [255, 225, 215], x: 0.25, y: 0.15, r: 0.08, a: 0.48 },
    },
  },

  // Mystic Poet — golden petals, dreamy hour.
  poet: {
    motif: "leaves",
    dark: {
      bg: "#100c05",
      nebulas: [nb(0.2, 0.35, 0.44, [160, 120, 20], 0.14), nb(0.78, 0.6, 0.4, [140, 90, 30], 0.11, 0.16)],
      particleColors: ["#fde68a", "#fbbf24", "#fcd34d", "#f9a8d4"],
      glowTop: [220, 180, 90], glowBottom: [130, 90, 40],
      orb: { color: [255, 230, 170], x: 0.7, y: 0.2, r: 0.055, a: 0.14 },
    },
    light: {
      bg: "#fdf6e6",
      nebulas: [nb(0.2, 0.35, 0.44, [250, 220, 160], 0.42), nb(0.78, 0.6, 0.4, [250, 200, 190], 0.3, 0.16)],
      particleColors: ["#d97706", "#f59e0b", "#ec4899", "#f9a8d4"],
      glowTop: [255, 235, 195], glowBottom: [255, 215, 190],
      orb: { color: [255, 245, 200], x: 0.68, y: 0.13, r: 0.1, a: 0.6 },
    },
  },

  // Council of All Guides — layered mystic indigo.
  council: {
    motif: "stars",
    dark: {
      bg: "#08061a",
      nebulas: [nb(0.2, 0.35, 0.46, [10, 130, 150], 0.15), nb(0.78, 0.32, 0.42, [90, 40, 190], 0.14, 0.19)],
      particleColors: ["#a5f3fc", "#c4b5fd", "#67e8f9", "#e9d5ff"],
      glowTop: [40, 180, 190], glowBottom: [90, 60, 200],
      orb: { color: [200, 245, 250], x: 0.25, y: 0.18, r: 0.05, a: 0.13 },
    },
    light: {
      bg: "#eaf7f8",
      nebulas: [nb(0.2, 0.35, 0.46, [170, 230, 235], 0.4), nb(0.78, 0.32, 0.42, [205, 195, 245], 0.3, 0.19)],
      particleColors: ["#0e7490", "#7c3aed", "#0891b2", "#8b5cf6"],
      glowTop: [210, 245, 245], glowBottom: [220, 215, 250],
      orb: { color: [255, 250, 225], x: 0.75, y: 0.15, r: 0.09, a: 0.52 },
    },
  },

  // Wisdom & reflection pages — parchment glow, drifting motes.
  wisdom: {
    motif: "leaves",
    dark: {
      bg: "#0d0a06",
      nebulas: [nb(0.22, 0.35, 0.42, [130, 100, 30], 0.13), nb(0.76, 0.62, 0.38, [90, 70, 20], 0.1, 0.14)],
      particleColors: ["#fbbf24", "#fde68a", "#fca5a5", "#a3e635"],
      glowTop: [190, 150, 70], glowBottom: [100, 75, 30],
      orb: { color: [250, 225, 175], x: 0.72, y: 0.2, r: 0.05, a: 0.12 },
    },
    light: {
      bg: "#fbf7ec",
      nebulas: [nb(0.22, 0.35, 0.42, [240, 220, 175], 0.4), nb(0.76, 0.62, 0.38, [230, 205, 160], 0.3, 0.14)],
      particleColors: ["#b45309", "#ca8a04", "#dc2626", "#65a30d"],
      glowTop: [250, 235, 205], glowBottom: [240, 220, 190],
      orb: { color: [255, 245, 210], x: 0.7, y: 0.13, r: 0.1, a: 0.58 },
    },
  },

  // Oracle & divination pages — deep violet mystery, lilac daylight.
  divination: {
    motif: "stars",
    dark: {
      bg: "#0a071c",
      nebulas: [nb(0.2, 0.3, 0.46, [110, 20, 170], 0.16), nb(0.8, 0.35, 0.42, [60, 10, 130], 0.13, 0.2), nb(0.5, 0.82, 0.36, [150, 20, 100], 0.1, 0.12)],
      particleColors: ["#e9d5ff", "#c4b5fd", "#f0abfc", "#a78bfa"],
      glowTop: [150, 60, 200], glowBottom: [80, 20, 150],
      orb: { color: [225, 200, 255], x: 0.24, y: 0.18, r: 0.05, a: 0.13 },
    },
    light: {
      bg: "#f5eefb",
      nebulas: [nb(0.2, 0.3, 0.46, [225, 195, 245], 0.4), nb(0.8, 0.35, 0.42, [200, 175, 240], 0.3, 0.2), nb(0.5, 0.82, 0.36, [235, 195, 220], 0.26, 0.12)],
      particleColors: ["#7e22ce", "#a21caf", "#9333ea", "#c026d3"],
      glowTop: [230, 210, 245], glowBottom: [225, 200, 240],
      orb: { color: [255, 245, 225], x: 0.76, y: 0.15, r: 0.09, a: 0.5 },
    },
  },

  // Breath & sound — calm tides.
  serenity: {
    motif: "waves",
    dark: {
      bg: "#050f14",
      nebulas: [nb(0.2, 0.35, 0.44, [10, 90, 130], 0.15), nb(0.78, 0.62, 0.4, [10, 60, 100], 0.12, 0.14)],
      particleColors: ["#67e8f9", "#38bdf8", "#a5f3fc", "#5eead4"],
      glowTop: [40, 170, 200], glowBottom: [10, 80, 130],
      orb: { color: [200, 240, 250], x: 0.75, y: 0.2, r: 0.05, a: 0.12 },
    },
    light: {
      bg: "#eaf6f8",
      nebulas: [nb(0.2, 0.35, 0.44, [175, 225, 235], 0.4), nb(0.78, 0.62, 0.4, [190, 230, 240], 0.3, 0.14)],
      particleColors: ["#0284c7", "#0e7490", "#0891b2", "#06b6d4"],
      glowTop: [210, 240, 245], glowBottom: [200, 235, 240],
      orb: { color: [255, 250, 225], x: 0.72, y: 0.14, r: 0.09, a: 0.55 },
    },
  },

  // Inner work — softened rose ember, tender and warm.
  innerwork: {
    motif: "embers",
    dark: {
      bg: "#0d0709",
      nebulas: [nb(0.22, 0.35, 0.44, [140, 40, 80], 0.14), nb(0.76, 0.62, 0.4, [90, 30, 60], 0.11, 0.15)],
      particleColors: ["#fb7185", "#f9a8d4", "#fbcfe8", "#f472b6"],
      glowTop: [200, 90, 130], glowBottom: [90, 30, 60],
      orb: { color: [240, 190, 210], x: 0.5, y: 0.82, r: 0.05, a: 0.11 },
    },
    light: {
      bg: "#fbeef2",
      nebulas: [nb(0.22, 0.35, 0.44, [245, 200, 215], 0.4), nb(0.76, 0.62, 0.4, [240, 190, 210], 0.3, 0.15)],
      particleColors: ["#be185d", "#db2777", "#e11d48", "#ec4899"],
      glowTop: [250, 220, 230], glowBottom: [245, 210, 222],
      orb: { color: [255, 235, 235], x: 0.28, y: 0.14, r: 0.09, a: 0.55 },
    },
  },
};

/** Maps a chat guide id to a scene key. Falls back to "council" for unknown ids. */
export function sceneForGuide(guideId: string | null | undefined): string {
  if (guideId && SCENES[guideId]) return guideId;
  return "council";
}

const ROUTE_SCENES: { test: RegExp; scene: string }[] = [
  { test: /^\/chat\//, scene: "" }, // resolved separately via guide id
  { test: /^\/(astrology|cosmic-calendar)$/, scene: "astrologer" },
  { test: /^\/(journal|wisdom-library|mantra-generator|numeroscope)$/, scene: "wisdom" },
  { test: /^\/(oracle|synchronicity|ritual-builder|dream-analyzer|archetype-quiz|soul-contract)$/, scene: "divination" },
  { test: /^\/(breath|sound-bath)$/, scene: "serenity" },
  { test: /^\/(shadow-bestiary|grief-garden|relationship-mirror)$/, scene: "innerwork" },
  { test: /^\/(inner-child|gratitude-alchemy)$/, scene: "nurturing" },
];

/** Resolves the active scene key for the current path (+ chat guide id, if any). */
export function sceneForPath(path: string, guideId?: string | null): string {
  if (path.startsWith("/chat/")) return sceneForGuide(guideId);
  for (const r of ROUTE_SCENES) {
    if (r.scene && r.test.test(path)) return r.scene;
  }
  return "home";
}
