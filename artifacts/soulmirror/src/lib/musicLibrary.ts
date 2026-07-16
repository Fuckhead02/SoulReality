const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export interface Track {
  id: string;
  categoryId: string;
  title: string;
  src: string;
}

export interface MusicCategory {
  id: string;
  emoji: string;
  name: string;
  tracks: Track[];
}

function track(categoryId: string, index: number, file: string): Track {
  return {
    id: `${categoryId}-${index}`,
    categoryId,
    title: `Track ${index}`,
    src: `${BASE}/audio/${categoryId}/${file}`,
  };
}

function externalTrack(categoryId: string, index: number, title: string, url: string): Track {
  return { id: `${categoryId}-${index}`, categoryId, title, src: url };
}

export const MUSIC_CATEGORIES: MusicCategory[] = [
  {
    id: "zen-tibet",
    emoji: "🧘",
    name: "Zen Tibet - Grounding & Breathing",
    tracks: [track("zen-tibet", 1, "track-1.mp3"), track("zen-tibet", 2, "track-2.mp3")],
  },
  {
    id: "cosmic-meditation",
    emoji: "🌌",
    name: "Cosmic Meditation",
    tracks: [track("cosmic-meditation", 1, "track-1.mp3"), track("cosmic-meditation", 2, "track-2.mp3")],
  },
  {
    id: "yoga-morning",
    emoji: "🧘‍♀️",
    name: "Yoga & Morning Meditation",
    tracks: [track("yoga-morning", 1, "track-1.mp3"), track("yoga-morning", 2, "track-2.mp3")],
  },
  {
    id: "shaman-meditation",
    emoji: "🪘",
    name: "Shaman Meditation",
    tracks: [track("shaman-meditation", 1, "track-1.mp3"), track("shaman-meditation", 2, "track-2.mp3")],
  },
  {
    id: "depth-abyss",
    emoji: "🌊",
    name: "Depth and Abyss",
    tracks: [
      track("depth-abyss", 1, "track-1.mp3"),
      track("depth-abyss", 2, "track-2.mp3"),
      track("depth-abyss", 3, "track-3.mp3"),
      track("depth-abyss", 4, "track-4.mp3"),
    ],
  },
  {
    id: "melancholy-acceptance",
    emoji: "🌧️",
    name: "Melancholy and Acceptance",
    tracks: [track("melancholy-acceptance", 1, "track-1.mp3"), track("melancholy-acceptance", 2, "track-2.mp3")],
  },
  {
    id: "alchemy-shadow",
    emoji: "🌑",
    name: "Alchemy of Shadow",
    tracks: [track("alchemy-shadow", 1, "track-1.mp3")],
  },
  {
    id: "soulrealm-special",
    emoji: "✦",
    name: "SoulRealm — Sacred Frequencies",
    tracks: [
      externalTrack(
        "soulrealm-special",
        1,
        "Sacred Resonance",
        "https://drive.google.com/uc?export=download&id=1JK4fA4rgDdhjhqISuAtfhwg8HUndrXcv&confirm=t",
      ),
    ],
  },
];

export const ALL_TRACKS: Track[] = MUSIC_CATEGORIES.flatMap((c) => c.tracks);

export function getCategory(id: string): MusicCategory | undefined {
  return MUSIC_CATEGORIES.find((c) => c.id === id);
}

export function getTrack(categoryId: string, trackId: string): Track | undefined {
  return getCategory(categoryId)?.tracks.find((t) => t.id === trackId);
}

/** Chamber guide id -> ambient music category id. */
export const CHAMBER_MUSIC: Record<string, string> = {
  stoic: "zen-tibet",
  nurturing: "yoga-morning",
  coach: "shaman-meditation",
  astrologer: "cosmic-meditation",
  alchemist: "alchemy-shadow",
  poet: "melancholy-acceptance",
  council: "depth-abyss",
};

/** Pseudo-category used for the Great Hall (main menu): the full 15-track pool. */
export const MAIN_MENU_CATEGORY = "__all__";

export function tracksForCategory(categoryId: string): Track[] {
  if (categoryId === MAIN_MENU_CATEGORY) return ALL_TRACKS;
  return getCategory(categoryId)?.tracks ?? [];
}

export function trackDisplayName(t: Track): { title: string; categoryName: string; emoji: string } {
  const cat = getCategory(t.categoryId);
  return { title: `${cat?.name.split(" ")[0] ?? ""} ${t.title}`.trim(), categoryName: cat?.name ?? "", emoji: cat?.emoji ?? "🎵" };
}
