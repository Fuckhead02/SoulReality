import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";

const PATTERNS: Record<string, { name: string; phases: Array<{ label: string; duration: number; color: string }>; description: string; symbol: string }> = {
  box: {
    name: "Box Breathing",
    symbol: "⬛",
    description: "4-4-4-4 · Calm the nervous system and restore balance",
    phases: [
      { label: "Inhale", duration: 4, color: "#818cf8" },
      { label: "Hold", duration: 4, color: "#c4b5fd" },
      { label: "Exhale", duration: 4, color: "#6d28d9" },
      { label: "Hold", duration: 4, color: "#4c1d95" },
    ],
  },
  "4-7-8": {
    name: "4-7-8 Breath",
    symbol: "🌙",
    description: "4-7-8 · Induce calm and prepare for sleep",
    phases: [
      { label: "Inhale", duration: 4, color: "#818cf8" },
      { label: "Hold", duration: 7, color: "#c4b5fd" },
      { label: "Exhale", duration: 8, color: "#6d28d9" },
    ],
  },
  coherent: {
    name: "Coherent Breath",
    symbol: "∞",
    description: "5-5 · Heart coherence and deep peace",
    phases: [
      { label: "Inhale", duration: 5, color: "#34d399" },
      { label: "Exhale", duration: 5, color: "#059669" },
    ],
  },
  energize: {
    name: "Energizing Breath",
    symbol: "☀",
    description: "2-1-4 · Awaken and invigorate your energy",
    phases: [
      { label: "Inhale", duration: 2, color: "#fbbf24" },
      { label: "Hold", duration: 1, color: "#f59e0b" },
      { label: "Exhale", duration: 4, color: "#d97706" },
    ],
  },
  wim: {
    name: "Power Breath",
    symbol: "⚡",
    description: "Quick + hold · Boost energy and mental clarity",
    phases: [
      { label: "Inhale", duration: 2, color: "#ef4444" },
      { label: "Exhale", duration: 2, color: "#dc2626" },
    ],
  },
};

export default function BreathPage() {
  const [, setLocation] = useLocation();
  const [selected, setSelected] = useState("box");
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [cycleCount, setCycleCount] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pattern = PATTERNS[selected]!;
  const phase = pattern.phases[phaseIdx % pattern.phases.length]!;

  const stop = useCallback(() => {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (elapsedRef.current) clearInterval(elapsedRef.current);
    setPhaseIdx(0);
    setSecondsLeft(pattern.phases[0]!.duration);
  }, [pattern]);

  useEffect(() => {
    setPhaseIdx(0);
    setSecondsLeft(pattern.phases[0]!.duration);
    setCycleCount(0);
    setElapsed(0);
    if (running) stop();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const start = () => {
    setRunning(true);
    setPhaseIdx(0);
    setSecondsLeft(pattern.phases[0]!.duration);
    setCycleCount(0);
    setElapsed(0);
  };

  useEffect(() => {
    if (!running) return;
    elapsedRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => { if (elapsedRef.current) clearInterval(elapsedRef.current); };
  }, [running]);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setPhaseIdx((p) => {
            const next = (p + 1) % pattern.phases.length;
            if (next === 0) setCycleCount((c) => c + 1);
            setSecondsLeft(pattern.phases[next]!.duration);
            return next;
          });
          return pattern.phases[(phaseIdx + 1) % pattern.phases.length]!.duration;
        }
        return s - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phaseIdx, pattern]);

  const progress = 1 - (secondsLeft - 1) / (phase.duration - 0.001);
  const scale = phase.label === "Inhale" ? 1 + 0.35 * progress : phase.label === "Exhale" ? 1.35 - 0.35 * progress : phaseIdx % 2 === 0 ? 1.35 : 1;

  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-4 py-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 w-full max-w-3xl">
        <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">← Return</button>
        <h1 className="text-4xl md:text-5xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>The Breath Temple</h1>
        <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>Breathe. Return. Arrive.</p>
      </motion.div>

      {/* Pattern selection */}
      {!running && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 max-w-3xl w-full mb-10">
          {Object.entries(PATTERNS).map(([key, p]) => (
            <button key={key} onClick={() => setSelected(key)}
              className={`cosmic-card rounded-xl p-4 text-center transition-all duration-300 cursor-pointer ${selected === key ? "ring-1 ring-purple-400" : ""}`}>
              <div className="text-2xl mb-1">{p.symbol}</div>
              <div className="text-xs text-purple-200 font-cinzel" style={{ fontFamily: "'Cinzel', serif" }}>{p.name}</div>
            </button>
          ))}
        </motion.div>
      )}

      {/* Breathing circle */}
      <div className="relative flex items-center justify-center mb-8" style={{ width: 280, height: 280 }}>
        {/* Outer glow rings */}
        {running && [1, 2, 3].map((i) => (
          <motion.div key={i} className="absolute rounded-full border border-purple-500/10"
            animate={{ scale: [1, 1.5 + i * 0.15], opacity: [0.3, 0] }}
            transition={{ duration: phase.duration, repeat: Infinity, delay: i * 0.4, ease: "easeOut" }}
            style={{ width: 200, height: 200, borderColor: phase.color + "30" }} />
        ))}

        {/* Main breathing circle */}
        <motion.div className="rounded-full flex items-center justify-center"
          animate={{ scale: running ? scale : 1 }}
          transition={{ duration: running ? 1 : 0.5, ease: "easeInOut" }}
          style={{ width: 200, height: 200, background: `radial-gradient(circle, ${(phase.color) + "40"} 0%, ${phase.color + "15"} 60%, transparent 100%)`, border: `2px solid ${phase.color}50` }}>
          <div className="text-center">
            {running ? (
              <>
                <div className="text-3xl font-bold mb-1" style={{ color: phase.color }}>{secondsLeft}</div>
                <div className="text-sm tracking-widest uppercase" style={{ color: phase.color, fontFamily: "'Cinzel', serif" }}>{phase.label}</div>
              </>
            ) : (
              <div className="text-4xl">{pattern.symbol}</div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Info */}
      <AnimatePresence mode="wait">
        {running ? (
          <motion.div key="running" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center mb-6">
            <div className="text-purple-300/70 text-sm mb-1">Cycle {cycleCount + 1} · {fmtTime(elapsed)}</div>
            <div className="flex gap-3 justify-center">
              {pattern.phases.map((ph, i) => (
                <div key={i} className={`w-2 h-2 rounded-full transition-all duration-500 ${i === phaseIdx % pattern.phases.length ? "scale-150" : "opacity-30"}`}
                  style={{ background: ph.color }} />
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center mb-6">
            <p className="text-purple-200/60 text-sm" style={{ fontFamily: "'Crimson Pro', serif" }}>{pattern.description}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="flex gap-4">
        {!running ? (
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={start}
            className="px-8 py-3 rounded-full text-sm tracking-widest uppercase font-cinzel transition-all duration-300 cursor-pointer"
            style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}>
            Begin
          </motion.button>
        ) : (
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={stop}
            className="px-8 py-3 rounded-full text-sm tracking-widest uppercase font-cinzel transition-all duration-300 cursor-pointer"
            style={{ background: "rgba(109,40,217,0.2)", color: "#c4b5fd", border: "1px solid #7c3aed50", fontFamily: "'Cinzel', serif" }}>
            Complete
          </motion.button>
        )}
      </div>
    </div>
  );
}
