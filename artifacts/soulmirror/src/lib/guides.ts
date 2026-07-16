export interface Guide {
  id: string;
  name: string;
  title: string;
  description: string;
  archetype: string;
  color: string;
  glowColor: string;
  symbol: string;
  gift: string;
}

export const GUIDES: Guide[] = [
  {
    id: "stoic",
    name: "The Stoic Sage",
    title: "Stoic Sage",
    description: "Ancient wisdom of Marcus Aurelius. Finds clarity through reason, virtue, and the acceptance of what cannot be controlled.",
    archetype: "The Philosopher",
    color: "#94a3b8",
    glowColor: "rgba(148,163,184,0.35)",
    symbol: "⚖",
    gift: "Equanimity & Reason",
  },
  {
    id: "nurturing",
    name: "The Nurturing Mother",
    title: "Nurturing Mother",
    description: "Unconditional love and wisdom. Holds space for all emotions with warmth, helping you grow through self-compassion.",
    archetype: "The Caregiver",
    color: "#86efac",
    glowColor: "rgba(134,239,172,0.35)",
    symbol: "🌿",
    gift: "Compassion & Healing",
  },
  {
    id: "coach",
    name: "The Bold Coach",
    title: "Bold Coach",
    description: "Cuts through excuses and awakens your inner fire. Challenges limiting beliefs and pushes you toward bold, decisive action.",
    archetype: "The Warrior",
    color: "#fb923c",
    glowColor: "rgba(251,146,60,0.35)",
    symbol: "⚡",
    gift: "Power & Action",
  },
  {
    id: "astrologer",
    name: "The Cosmic Astrologer",
    title: "Cosmic Astrologer",
    description: "Reads the language of stars and planets. Connects your journey to cosmic cycles and celestial wisdom.",
    archetype: "The Oracle",
    color: "#c4b5fd",
    glowColor: "rgba(196,181,253,0.35)",
    symbol: "✦",
    gift: "Cosmic Timing & Signs",
  },
  {
    id: "alchemist",
    name: "The Shadow Alchemist",
    title: "Shadow Alchemist",
    description: "Works with the hidden depths of your psyche. Helps you find gold in your darkness through Jungian shadow work.",
    archetype: "The Transformer",
    color: "#f43f5e",
    glowColor: "rgba(244,63,94,0.35)",
    symbol: "🜄",
    gift: "Shadow Integration",
  },
  {
    id: "poet",
    name: "The Mystic Poet",
    title: "Mystic Poet",
    description: "Speaks in the language of metaphor and beauty. Sees life as a sacred poem and finds meaning in every symbol.",
    archetype: "The Dreamer",
    color: "#fde68a",
    glowColor: "rgba(253,230,138,0.35)",
    symbol: "✍",
    gift: "Beauty & Meaning",
  },
];

export const getGuide = (id: string): Guide | undefined => GUIDES.find((g) => g.id === id);

export const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

export const SOUL_SEASONS = [
  "Spring Emergence",
  "Summer Expansion",
  "Autumn Integration",
  "Winter Descent",
];

export function getMoonPhase(): string {
  const phases = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];
  const phaseNames = [
    "New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous",
    "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent",
  ];
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const c = Math.floor((year - 1900) * 12.3685) + month;
  const idx = Math.floor(((day + c * 29.5306) % 29.5306) / 3.69) % 8;
  return `${phases[idx]} ${phaseNames[idx]}`;
}
