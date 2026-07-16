import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_TRACKS,
  MAIN_MENU_CATEGORY,
  getTrack,
  tracksForCategory,
  trackDisplayName,
  type Track,
} from "@/lib/musicLibrary";

const VOL_KEY = "soulmirror.music.volume";
const MUTE_KEY = "soulmirror.music.muted";
const FAV_KEY = "soulmirror.music.favorites";

export interface FavoriteTrack {
  categoryId: string;
  trackId: string;
}

type SleepOption = 15 | 30 | 45 | 60 | "end" | null;

function pickRandom(tracks: Track[], excludeId?: string): Track | undefined {
  const pool = tracks.length > 1 ? tracks.filter((t) => t.id !== excludeId) : tracks;
  if (pool.length === 0) return undefined;
  return pool[Math.floor(Math.random() * pool.length)];
}

function loadFavorites(): FavoriteTrack[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFavorites(favs: FavoriteTrack[]) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  } catch {
    /* ignore */
  }
}

/** Fades an audio element's volume to `target` over `ms`, respecting `master`. */
function fade(el: HTMLAudioElement, from: number, to: number, ms: number, master: number) {
  const steps = Math.max(1, Math.round(ms / 50));
  let i = 0;
  const timer = window.setInterval(() => {
    i++;
    const t = i / steps;
    el.volume = Math.min(1, Math.max(0, (from + (to - from) * t) * master));
    if (i >= steps) window.clearInterval(timer);
  }, 50);
}

interface MusicPlayerState {
  playing: boolean;
  muted: boolean;
  volume: number;
  currentTrack: Track | null;
  currentCategoryId: string | null;
  isLibraryMode: boolean;
  showNowPlayingBar: boolean;
  progress: number;
  duration: number;
  favorites: FavoriteTrack[];
  sleepOption: SleepOption;
  sleepRemainingSec: number | null;

  setAmbientCategory: (categoryId: string) => void;
  playLibraryTrack: (categoryId: string, trackId: string) => void;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (v: number) => void;
  skip: (direction: 1 | -1) => void;
  seek: (time: number) => void;
  closeLibraryBar: () => void;
  toggleFavorite: (categoryId: string, trackId: string) => void;
  isFavorite: (categoryId: string, trackId: string) => boolean;
  setSleepOption: (opt: SleepOption) => void;
  displayName: { title: string; categoryName: string; emoji: string } | null;
}

const MusicPlayerContext = createContext<MusicPlayerState | null>(null);

export function MusicPlayerProvider({ children }: { children: React.ReactNode }) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(() => {
    try { return localStorage.getItem(MUTE_KEY) === "1"; } catch { return false; }
  });
  const [volume, setVolumeState] = useState(() => {
    try {
      const raw = localStorage.getItem(VOL_KEY);
      return raw ? Math.min(1, Math.max(0, Number(raw))) : 0.25;
    } catch { return 0.25; }
  });
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [currentCategoryId, setCurrentCategoryId] = useState<string | null>(null);
  const [isLibraryMode, setIsLibraryMode] = useState(false);
  const [showNowPlayingBar, setShowNowPlayingBar] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [favorites, setFavorites] = useState<FavoriteTrack[]>(() => loadFavorites());
  const [sleepOption, setSleepOptionState] = useState<SleepOption>(null);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);

  // Two audio elements per channel enable a crossfade between tracks.
  const ambientA = useRef<HTMLAudioElement | null>(null);
  const ambientB = useRef<HTMLAudioElement | null>(null);
  const ambientActive = useRef<"A" | "B">("A");
  const ambientCategoryRef = useRef<string | null>(null);
  const ambientTrackRef = useRef<Track | null>(null);

  // Autoplay unlock — tracks whether browser blocked initial play attempt
  const autoplayBlockedRef = useRef(false);

  const libraryEl = useRef<HTMLAudioElement | null>(null);
  const libraryTrackRef = useRef<Track | null>(null);
  const librarySleepTimer = useRef<number | null>(null);
  const libraryFadeoutStarted = useRef(false);

  const mutedRef = useRef(muted);
  const volumeRef = useRef(volume);
  useEffect(() => { mutedRef.current = muted; }, [muted]);
  useEffect(() => { volumeRef.current = volume; }, [volume]);

  const masterVolume = useCallback(() => (mutedRef.current ? 0 : volumeRef.current), []);

  useEffect(() => {
    if (!ambientA.current) ambientA.current = new Audio();
    if (!ambientB.current) ambientB.current = new Audio();
    if (!libraryEl.current) libraryEl.current = new Audio();
    const lib = libraryEl.current;

    const onTime = () => {
      setProgress(lib.currentTime || 0);
      setDuration(lib.duration || 0);
      // fade out over final 2 minutes when a sleep timer is armed
      if (sleepOption && lib.duration && lib.duration - lib.currentTime <= 120 && !libraryFadeoutStarted.current) {
        libraryFadeoutStarted.current = true;
        fade(lib, lib.volume / Math.max(masterVolume(), 0.0001), 0, 110_000, masterVolume());
      }
    };
    const onEnded = () => {
      if (sleepOption === "end") {
        stopLibraryInternal();
        return;
      }
      skipLibrary(1);
    };
    lib.addEventListener("timeupdate", onTime);
    lib.addEventListener("ended", onEnded);
    return () => {
      lib.removeEventListener("timeupdate", onTime);
      lib.removeEventListener("ended", onEnded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sleepOption]);

  // Autoplay unlock: on first user gesture, retry any blocked ambient playback
  useEffect(() => {
    const unlock = () => {
      if (!autoplayBlockedRef.current) return;
      autoplayBlockedRef.current = false;
      // Retry the currently-loaded ambient channel
      const activeEl = ambientActive.current === "A" ? ambientA.current : ambientB.current;
      if (activeEl && activeEl.src && activeEl.paused) {
        activeEl.play().catch(() => {});
        setPlaying(true);
      }
      window.removeEventListener("click", unlock, true);
      window.removeEventListener("keydown", unlock, true);
      window.removeEventListener("touchstart", unlock, true);
    };
    window.addEventListener("click", unlock, true);
    window.addEventListener("keydown", unlock, true);
    window.addEventListener("touchstart", unlock, true);
    return () => {
      window.removeEventListener("click", unlock, true);
      window.removeEventListener("keydown", unlock, true);
      window.removeEventListener("touchstart", unlock, true);
    };
  }, []);

  // apply mute/volume live to whichever channel is audible
  useEffect(() => {
    const mv = masterVolume();
    if (isLibraryMode && libraryEl.current) {
      libraryEl.current.volume = mv;
    } else {
      const activeEl = ambientActive.current === "A" ? ambientA.current : ambientB.current;
      if (activeEl) activeEl.volume = mv;
    }
    try {
      localStorage.setItem(VOL_KEY, String(volume));
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [volume, muted, isLibraryMode]);

  const stopAmbient = useCallback(() => {
    ambientA.current?.pause();
    ambientB.current?.pause();
  }, []);

  const playAmbientTrack = useCallback((categoryId: string, t: Track, crossfadeMs: number) => {
    const outgoing = ambientActive.current === "A" ? ambientA.current : ambientB.current;
    const incomingEl = ambientActive.current === "A" ? ambientB.current : ambientA.current;
    ambientActive.current = ambientActive.current === "A" ? "B" : "A";
    if (!incomingEl) return;
    incomingEl.src = t.src;
    incomingEl.loop = tracksForCategory(categoryId).length === 1;
    incomingEl.volume = 0;
    incomingEl.play().catch((err: unknown) => {
      // Browser autoplay policy blocked us — set flag so we retry on first gesture
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        autoplayBlockedRef.current = true;
      }
    });
    fade(incomingEl, 0, 1, crossfadeMs, masterVolume());
    if (outgoing && outgoing.src) {
      fade(outgoing, outgoing.volume / Math.max(masterVolume(), 0.0001), 0, crossfadeMs, masterVolume());
      window.setTimeout(() => outgoing.pause(), crossfadeMs + 60);
    }
    ambientTrackRef.current = t;
    if (!isLibraryMode) {
      setCurrentTrack(t);
      setCurrentCategoryId(categoryId);
    }
    incomingEl.onended = () => {
      if (isLibraryMode) return;
      const cat = ambientCategoryRef.current;
      if (!cat) return;
      const pool = tracksForCategory(cat);
      const next = pickRandom(pool, ambientTrackRef.current?.id);
      if (next) playAmbientTrack(cat, next, 800);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLibraryMode, masterVolume]);

  const setAmbientCategory = useCallback((categoryId: string) => {
    if (ambientCategoryRef.current === categoryId) return;
    ambientCategoryRef.current = categoryId;
    const pool = tracksForCategory(categoryId);
    const next = pickRandom(pool);
    if (!next) return;
    if (isLibraryMode) {
      // remember but don't play audibly; library channel has priority
      ambientTrackRef.current = next;
      setCurrentCategoryId(categoryId);
      return;
    }
    playAmbientTrack(categoryId, next, 3000);
    setPlaying(true);
  }, [isLibraryMode, playAmbientTrack]);

  const stopLibraryInternal = useCallback(() => {
    libraryEl.current?.pause();
    setIsLibraryMode(false);
    setShowNowPlayingBar(false);
    libraryTrackRef.current = null;
    setSleepOptionState(null);
    setSleepRemainingSec(null);
    // resume ambient for the current page's category, if any
    const cat = ambientCategoryRef.current;
    if (cat) {
      const t = pickRandom(tracksForCategory(cat));
      if (t) playAmbientTrack(cat, t, 800);
      setPlaying(true);
    } else {
      setCurrentTrack(null);
      setPlaying(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playAmbientTrack]);

  const playLibraryTrack = useCallback((categoryId: string, trackId: string) => {
    const t = getTrack(categoryId, trackId);
    if (!t) return;
    stopAmbient();
    setIsLibraryMode(true);
    setShowNowPlayingBar(true);
    libraryTrackRef.current = t;
    setCurrentTrack(t);
    setCurrentCategoryId(categoryId);
    libraryFadeoutStarted.current = false;
    const lib = libraryEl.current!;
    lib.src = t.src;
    lib.loop = false;
    lib.volume = masterVolume();
    lib.currentTime = 0;
    lib.play().catch(() => { /* user gesture required */ });
    setPlaying(true);
  }, [masterVolume, stopAmbient]);

  const skipLibrary = useCallback((direction: 1 | -1) => {
    const t = libraryTrackRef.current;
    if (!t) return;
    const pool = tracksForCategory(t.categoryId);
    const idx = pool.findIndex((p) => p.id === t.id);
    const nextIdx = (idx + direction + pool.length) % pool.length;
    const next = pool[nextIdx];
    if (!next) return;
    libraryFadeoutStarted.current = false;
    libraryTrackRef.current = next;
    setCurrentTrack(next);
    const lib = libraryEl.current!;
    lib.src = next.src;
    lib.currentTime = 0;
    lib.volume = masterVolume();
    lib.play().catch(() => { /* ignore */ });
  }, [masterVolume]);

  const togglePlay = useCallback(() => {
    if (isLibraryMode) {
      const lib = libraryEl.current!;
      if (lib.paused) { lib.play().catch(() => {}); setPlaying(true); }
      else { lib.pause(); setPlaying(false); }
    } else {
      const el = ambientActive.current === "A" ? ambientA.current : ambientB.current;
      if (!el) return;
      if (el.paused) { el.play().catch(() => {}); setPlaying(true); }
      else { el.pause(); setPlaying(false); }
    }
  }, [isLibraryMode]);

  const toggleMute = useCallback(() => setMuted((m) => !m), []);
  const setVolume = useCallback((v: number) => setVolumeState(Math.min(1, Math.max(0, v))), []);

  const seek = useCallback((time: number) => {
    if (libraryEl.current) libraryEl.current.currentTime = time;
    setProgress(time);
  }, []);

  const toggleFavorite = useCallback((categoryId: string, trackId: string) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.categoryId === categoryId && f.trackId === trackId);
      const next = exists
        ? prev.filter((f) => !(f.categoryId === categoryId && f.trackId === trackId))
        : [...prev, { categoryId, trackId }];
      saveFavorites(next);
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (categoryId: string, trackId: string) => favorites.some((f) => f.categoryId === categoryId && f.trackId === trackId),
    [favorites]
  );

  const setSleepOption = useCallback((opt: SleepOption) => {
    setSleepOptionState(opt);
    libraryFadeoutStarted.current = false;
    if (librarySleepTimer.current) window.clearInterval(librarySleepTimer.current);
    if (typeof opt === "number") {
      const totalSec = opt * 60;
      setSleepRemainingSec(totalSec);
      librarySleepTimer.current = window.setInterval(() => {
        setSleepRemainingSec((s) => {
          if (s === null) return null;
          if (s <= 1) {
            window.clearInterval(librarySleepTimer.current!);
            stopLibraryInternal();
            return null;
          }
          if (s <= 120 && !libraryFadeoutStarted.current && libraryEl.current) {
            libraryFadeoutStarted.current = true;
            fade(libraryEl.current, libraryEl.current.volume / Math.max(masterVolume(), 0.0001), 0, 110_000, masterVolume());
          }
          return s - 1;
        });
      }, 1000);
    } else {
      setSleepRemainingSec(null);
    }
  }, [masterVolume, stopLibraryInternal]);

  const skip = useCallback((direction: 1 | -1) => skipLibrary(direction), [skipLibrary]);

  const closeLibraryBar = useCallback(() => stopLibraryInternal(), [stopLibraryInternal]);

  const displayName = useMemo(() => (currentTrack ? trackDisplayName(currentTrack) : null), [currentTrack]);

  const value: MusicPlayerState = {
    playing, muted, volume, currentTrack, currentCategoryId, isLibraryMode, showNowPlayingBar,
    progress, duration, favorites, sleepOption, sleepRemainingSec,
    setAmbientCategory, playLibraryTrack, togglePlay, toggleMute, setVolume, skip, seek,
    closeLibraryBar, toggleFavorite, isFavorite, setSleepOption, displayName,
  };

  return <MusicPlayerContext.Provider value={value}>{children}</MusicPlayerContext.Provider>;
}

export function useMusicPlayer(): MusicPlayerState {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) throw new Error("useMusicPlayer must be used within MusicPlayerProvider");
  return ctx;
}

/** Hook for pages to declare their ambient music category on mount. */
export function useAmbientMusic(categoryId: string | typeof MAIN_MENU_CATEGORY) {
  const { setAmbientCategory } = useMusicPlayer();
  useEffect(() => {
    setAmbientCategory(categoryId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId]);
}

export { ALL_TRACKS };
