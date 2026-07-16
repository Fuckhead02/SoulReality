import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";
import { useMusicPlayer } from "@/lib/musicPlayer";

/**
 * Small circular play/pause + mute controls with a fading track-name label.
 * Used top-right on the Great Hall and inside every guide chamber.
 */
export default function MiniPlayerControls({ accentColor = "#c4b5fd" }: { accentColor?: string }) {
  const { playing, muted, togglePlay, toggleMute, displayName, isLibraryMode } = useMusicPlayer();
  const [labelVisible, setLabelVisible] = useState(true);
  const hideTimer = useRef<number | null>(null);
  const lastTitle = useRef<string | null>(null);

  useEffect(() => {
    const title = displayName?.title ?? null;
    if (title && title !== lastTitle.current) {
      lastTitle.current = title;
      setLabelVisible(true);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
      hideTimer.current = window.setTimeout(() => setLabelVisible(false), 5000);
    }
    return () => { if (hideTimer.current) window.clearTimeout(hideTimer.current); };
  }, [displayName?.title]);

  if (isLibraryMode) return null; // library playback surfaces via the Now Playing bar instead

  return (
    <div className="flex flex-col items-end gap-1.5" style={{ fontFamily: "'Crimson Pro', serif" }}>
      <div className="flex items-center gap-2">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={togglePlay}
          title={playing ? "Pause music" : "Play music"}
          className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
          style={{ background: "rgba(10,10,30,0.55)", border: `1px solid ${accentColor}40` }}
        >
          {playing ? <Pause size={13} color={accentColor} /> : <Play size={13} color={accentColor} style={{ marginLeft: 1 }} />}
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={toggleMute}
          title={muted ? "Unmute" : "Mute"}
          className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer relative"
          style={{ background: "rgba(10,10,30,0.55)", border: `1px solid ${accentColor}40` }}
        >
          {muted ? <VolumeX size={13} color={accentColor} /> : <Volume2 size={13} color={accentColor} />}
        </motion.button>
      </div>
      <AnimatePresence>
        {labelVisible && displayName?.title && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-[9px] uppercase tracking-widest pr-1 text-right max-w-[140px] truncate"
            style={{ color: `${accentColor}99` }}
          >
            {displayName.title}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
