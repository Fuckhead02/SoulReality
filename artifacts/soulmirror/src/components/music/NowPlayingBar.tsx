import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, Heart, Moon, X } from "lucide-react";
import { useMusicPlayer } from "@/lib/musicPlayer";
import { useLanguage } from "@/lib/i18n";

function formatTime(sec: number): string {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const SLEEP_OPTIONS: { label: string; value: 15 | 30 | 45 | 60 | "end" }[] = [
  { label: "15 min", value: 15 },
  { label: "30 min", value: 30 },
  { label: "45 min", value: 45 },
  { label: "60 min", value: 60 },
  { label: "End of track", value: "end" },
];

export default function NowPlayingBar() {
  const {
    showNowPlayingBar, playing, muted, currentTrack, currentCategoryId, progress, duration,
    displayName, togglePlay, toggleMute, volume, setVolume, seek, skip, closeLibraryBar,
    toggleFavorite, isFavorite, sleepOption, sleepRemainingSec, setSleepOption,
  } = useMusicPlayer();
  const { t } = useLanguage();

  const [minimized, setMinimized] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [sleepOpen, setSleepOpen] = useState(false);
  const [flashVolume, setFlashVolume] = useState(false);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const idleTimer = useRef<number | null>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const flashTimer = useRef<number | null>(null);

  const resetIdleTimer = () => {
    setMinimized(false);
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setMinimized(true), 10_000);
  };

  useEffect(() => {
    if (!showNowPlayingBar) return;
    resetIdleTimer();
    return () => { if (idleTimer.current) window.clearTimeout(idleTimer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showNowPlayingBar]);

  if (!showNowPlayingBar || !currentTrack) return null;

  const fav = isFavorite(currentTrack.categoryId, currentTrack.id);
  const pct = duration > 0 ? (progress / duration) * 100 : 0;

  const onPointerDown = (e: React.PointerEvent) => {
    dragStart.current = { x: e.clientX, y: e.clientY };
    resetIdleTimer();
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    dragStart.current = null;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
      // horizontal swipe: skip tracks
      if (dx < 0) { setSlideDir(1); skip(1); } else { setSlideDir(-1); skip(-1); }
      if (navigator.vibrate) navigator.vibrate(15);
    } else if (Math.abs(dy) > 30) {
      // vertical swipe on the right half: volume gesture
      const delta = -dy / 300;
      setVolume(volume + delta);
      setFlashVolume(true);
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => setFlashVolume(false), 900);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60]" style={{ fontFamily: "'Crimson Pro', serif" }} onMouseMove={resetIdleTimer}>
      <AnimatePresence mode="wait">
        {minimized ? (
          <motion.button
            key="line"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={resetIdleTimer}
            className="w-full h-1 cursor-pointer"
            style={{ background: "linear-gradient(90deg, rgba(196,181,253,0.5), rgba(147,197,253,0.5))" }}
            title="Now playing — tap to expand"
          />
        ) : (
          <motion.div
            key="bar"
            initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="relative px-4 py-3"
            style={{
              background: "rgba(6,6,22,0.92)",
              backdropFilter: "blur(24px)",
              borderTop: "1px solid rgba(196,181,253,0.15)",
            }}
          >
            {/* progress scrub bar */}
            <div
              className="absolute top-0 left-0 right-0 h-1.5 cursor-pointer group"
              onClick={(e) => {
                const rect = (e.target as HTMLElement).getBoundingClientRect();
                const ratio = (e.clientX - rect.left) / rect.width;
                seek(ratio * duration);
              }}
            >
              <div className="h-full bg-purple-900/30" />
              <div className="absolute top-0 left-0 h-full bg-purple-400/70 group-hover:bg-purple-300" style={{ width: `${pct}%` }} />
            </div>

            <div
              className="flex items-center gap-3 select-none"
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
            >
              {/* icon / art placeholder */}
              <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-lg"
                style={{ background: "rgba(147,51,234,0.15)", border: "1px solid rgba(196,181,253,0.2)" }}>
                {displayName?.emoji ?? "🎵"}
              </div>

              <div className="flex-1 min-w-0 relative h-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentTrack.id}
                    initial={{ x: 24 * slideDir, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -24 * slideDir, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="absolute inset-0"
                  >
                    <div className="text-sm text-purple-100 truncate">{displayName?.title}</div>
                    <div className="text-[10px] uppercase tracking-widest text-purple-400/50 truncate">{displayName?.categoryName}</div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <span className="text-[10px] text-purple-400/50 tabular-nums hidden sm:inline">{formatTime(progress)}</span>

              <button onClick={togglePlay} className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer flex-shrink-0"
                style={{ background: "rgba(147,51,234,0.18)", border: "1px solid rgba(196,181,253,0.3)" }}>
                {playing ? <Pause size={15} color="#e9d5ff" /> : <Play size={15} color="#e9d5ff" style={{ marginLeft: 1 }} />}
              </button>

              <span className="text-[10px] text-purple-400/50 tabular-nums hidden sm:inline">{formatTime(duration)}</span>

              {/* favorite */}
              <button onClick={() => toggleFavorite(currentTrack.categoryId, currentTrack.id)} className="cursor-pointer flex-shrink-0" title="Favorite">
                <Heart size={16} color={fav ? "#f472b6" : "#c4b5fd80"} fill={fav ? "#f472b6" : "none"} />
              </button>

              {/* sleep timer */}
              <div className="relative flex-shrink-0">
                <button onClick={() => setSleepOpen((s) => !s)} className="cursor-pointer flex items-center gap-1" title="Sleep timer">
                  <Moon size={16} color={sleepOption ? "#93c5fd" : "#c4b5fd80"} />
                  {sleepRemainingSec !== null && (
                    <span className="text-[9px] text-blue-300 tabular-nums">{Math.ceil(sleepRemainingSec / 60)}m</span>
                  )}
                </button>
                <AnimatePresence>
                  {sleepOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
                      className="absolute bottom-10 right-0 cosmic-card rounded-lg p-2 w-36 z-10"
                    >
                      {SLEEP_OPTIONS.map((opt) => (
                        <button key={String(opt.value)}
                          onClick={() => { setSleepOption(opt.value); setSleepOpen(false); }}
                          className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-purple-800/30 cursor-pointer text-purple-200"
                        >{opt.label}</button>
                      ))}
                      {sleepOption && (
                        <button onClick={() => { setSleepOption(null); setSleepOpen(false); }}
                          className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-purple-800/30 cursor-pointer text-purple-400/60">
                          Cancel timer
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* volume */}
              <div className="relative flex-shrink-0">
                <button onClick={() => { toggleMute(); }} onDoubleClick={() => setVolumeOpen((v) => !v)} className="cursor-pointer" title="Mute">
                  {muted || volume === 0 ? <VolumeX size={16} color="#c4b5fd80" /> : <Volume2 size={16} color="#c4b5fd" />}
                </button>
                <button onClick={() => setVolumeOpen((v) => !v)} className="absolute -top-1 -right-2 text-[8px] text-purple-400/50 cursor-pointer">▾</button>
                <AnimatePresence>
                  {(volumeOpen) && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                      className="absolute bottom-10 right-0 cosmic-card rounded-lg p-3 flex flex-col items-center gap-2 h-28 z-10"
                    >
                      <input
                        type="range" min={0} max={1} step={0.01} value={volume}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        className="accent-purple-400 cursor-pointer"
                        style={{ writingMode: "vertical-lr" as any, direction: "rtl", height: "80px" }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
                <AnimatePresence>
                  {flashVolume && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="absolute -top-6 right-0 text-[10px] text-purple-200 bg-black/60 px-1.5 py-0.5 rounded"
                    >{Math.round(volume * 100)}%</motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button onClick={closeLibraryBar} className="cursor-pointer flex-shrink-0" title="Close">
                <X size={16} color="#c4b5fd80" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
