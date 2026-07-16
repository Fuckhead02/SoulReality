import { createContext, useContext, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AMBIENT_SOUNDS,
  buildAmbientGraph,
  loadAmbientPrefs,
  saveAmbientPrefs,
  type AmbientSoundId,
} from "@/lib/ambientSound";

interface AmbientWidgetState { open: boolean; setOpen: (o: boolean | ((o: boolean) => boolean)) => void; }
const AmbientWidgetContext = createContext<AmbientWidgetState | null>(null);

export function AmbientWidgetProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return <AmbientWidgetContext.Provider value={{ open, setOpen }}>{children}</AmbientWidgetContext.Provider>;
}

export function useAmbientWidget(): AmbientWidgetState {
  const ctx = useContext(AmbientWidgetContext);
  if (!ctx) throw new Error("useAmbientWidget must be used within AmbientWidgetProvider");
  return ctx;
}

export default function AmbientSoundWidget() {
  const { open, setOpen } = useAmbientWidget();
  const [sound, setSound] = useState<AmbientSoundId>("off");
  const [volume, setVolume] = useState(0.35);
  const [initialized, setInitialized] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const graphRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    const prefs = loadAmbientPrefs();
    setSound(prefs.sound);
    setVolume(prefs.volume);
    setInitialized(true);
  }, []);

  useEffect(() => {
    if (!initialized) return;
    saveAmbientPrefs({ sound, volume });

    if (sound === "off") {
      if (graphRef.current) {
        graphRef.current.stop();
        graphRef.current = null;
      }
      return;
    }

    if (!ctxRef.current) {
      const ac = new (window.AudioContext || (window as any).webkitAudioContext)();
      ctxRef.current = ac;
      const master = ac.createGain();
      master.gain.value = volume;
      master.connect(ac.destination);
      gainRef.current = master;
    }
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();

    if (graphRef.current) {
      graphRef.current.stop();
      graphRef.current = null;
    }
    if (gainRef.current) {
      graphRef.current = buildAmbientGraph(ctxRef.current, gainRef.current, sound);
    }

    return () => {
      // crossfade handled by rebuilding on next change; final cleanup on unmount below
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sound, initialized]);

  useEffect(() => {
    if (gainRef.current) gainRef.current.gain.value = volume;
    if (initialized) saveAmbientPrefs({ sound, volume });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [volume]);

  useEffect(() => {
    return () => {
      graphRef.current?.stop();
      ctxRef.current?.close();
    };
  }, []);

  const active = AMBIENT_SOUNDS.find((s) => s.id === sound) ?? AMBIENT_SOUNDS[0];

  return (
    <div className="fixed bottom-5 right-5 z-50" style={{ fontFamily: "'Crimson Pro', serif" }}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="cosmic-card rounded-xl p-4 mb-3 w-56"
          >
            <div className="text-xs tracking-widest uppercase text-purple-300/60 mb-3 text-center">
              Ambient Sound
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {AMBIENT_SOUNDS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSound(s.id)}
                  className={`flex flex-col items-center gap-1 rounded-lg py-2 text-[10px] uppercase tracking-wide transition-all cursor-pointer ${
                    sound === s.id
                      ? "bg-purple-800/40 border border-purple-400 text-purple-100"
                      : "bg-black/20 border border-purple-500/15 text-purple-400/60 hover:text-purple-200"
                  }`}
                >
                  <span className="text-base">{s.symbol}</span>
                  {s.label}
                </button>
              ))}
            </div>
            <label className="text-[10px] uppercase tracking-widest text-purple-400/50 block mb-1">
              Volume
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              disabled={sound === "off"}
              className="w-full accent-purple-400 disabled:opacity-30"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((o) => !o)}
        className="w-11 h-11 rounded-full cosmic-card flex items-center justify-center cursor-pointer relative"
        title="Ambient Sound"
      >
        <span className="text-lg" style={{ color: sound === "off" ? "rgba(196,181,253,0.4)" : "#c4b5fd" }}>
          {active.symbol}
        </span>
        {sound !== "off" && (
          <motion.span
            className="absolute inset-0 rounded-full border border-purple-400/40"
            animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </motion.button>
    </div>
  );
}
