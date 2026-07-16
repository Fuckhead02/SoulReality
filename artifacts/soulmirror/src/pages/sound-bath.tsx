import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateSoundBathSession,
  useListSoundBathSessions,
  getListSoundBathSessionsQueryKey,
} from "@workspace/api-client-react";

const FREQUENCIES = [
  { freq: 396, label: "Liberating Guilt", color: "#f43f5e" }, // Red
  { freq: 417, label: "Facilitating Change", color: "#f97316" }, // Orange
  { freq: 528, label: "Transformation", color: "#eab308" }, // Yellow
  { freq: 639, label: "Connection", color: "#22c55e" }, // Green
  { freq: 741, label: "Expression", color: "#0ea5e9" }, // Light Blue
  { freq: 852, label: "Spiritual Order", color: "#3b82f6" }, // Blue
  { freq: 963, label: "Divine Connection", color: "#8b5cf6" }, // Indigo
];

const DURATIONS = [5, 10, 15, 20, 30];

export default function SoundBathPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const [selectedFreq, setSelectedFreq] = useState(FREQUENCIES[2]);
  const [selectedDuration, setSelectedDuration] = useState(10);
  const [natureSound, setNatureSound] = useState<"rain" | "ocean" | null>(null);
  
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [feltNote, setFeltNote] = useState("");

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscGainRef = useRef<GainNode | null>(null);
  const noiseSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const intervalRef = useRef<number | null>(null);

  const { data: sessions = [] } = useListSoundBathSessions();
  const { mutate: createSession, isPending: isSaving } = useCreateSoundBathSession({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSoundBathSessionsQueryKey() });
        setShowSavePrompt(false);
        setFeltNote("");
      }
    }
  });

  const cleanupAudio = () => {
    if (audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      const t = ctx.currentTime;
      if (oscGainRef.current) {
        oscGainRef.current.gain.linearRampToValueAtTime(0, t + 2);
      }
      if (masterGainRef.current) {
        masterGainRef.current.gain.linearRampToValueAtTime(0, t + 2);
      }
      setTimeout(() => {
        if (oscRef.current) oscRef.current.stop();
        if (noiseSrcRef.current) noiseSrcRef.current.stop();
        if (audioCtxRef.current?.state !== 'closed') {
           audioCtxRef.current?.close();
        }
        audioCtxRef.current = null;
      }, 2000);
    }
  };

  useEffect(() => {
    return cleanupAudio;
  }, []);

  const handleStart = () => {
    setIsRunning(true);
    setElapsed(0);
    setShowSavePrompt(false);
    setFeltNote("");
    
    const ac = new (window.AudioContext || (window as any).webkitAudioContext)();
    audioCtxRef.current = ac;
    
    const masterGain = ac.createGain();
    masterGain.connect(ac.destination);
    masterGainRef.current = masterGain;

    // Tone
    const osc = ac.createOscillator();
    const oscGain = ac.createGain();
    osc.type = "sine";
    osc.frequency.value = selectedFreq.freq;
    oscGain.gain.setValueAtTime(0, ac.currentTime);
    oscGain.gain.linearRampToValueAtTime(0.3, ac.currentTime + 2); // gentle volume
    osc.connect(oscGain);
    oscGain.connect(masterGain);
    osc.start();
    oscRef.current = osc;
    oscGainRef.current = oscGain;

    // Nature Sound
    if (natureSound) {
      const bufferSize = ac.sampleRate * 2;
      const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
      }
      const noiseSrc = ac.createBufferSource();
      noiseSrc.buffer = buffer;
      noiseSrc.loop = true;

      const noiseFilter = ac.createBiquadFilter();
      const noiseGain = ac.createGain();
      
      if (natureSound === "ocean") {
        noiseFilter.type = "lowpass";
        noiseFilter.frequency.value = 800;
        const lfo = ac.createOscillator();
        lfo.type = "sine";
        lfo.frequency.value = 0.08; // very slow wave
        const lfoGain = ac.createGain();
        lfoGain.gain.value = 0.3;
        lfo.connect(lfoGain);
        lfoGain.connect(noiseGain.gain);
        lfo.start();
      } else if (natureSound === "rain") {
        noiseFilter.type = "highpass";
        noiseFilter.frequency.value = 1200;
        noiseGain.gain.value = 0.08;
      }

      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(masterGain);
      noiseSrc.start();
      noiseSrcRef.current = noiseSrc;
    }

    intervalRef.current = window.setInterval(() => {
      setElapsed(e => {
        const next = e + 1;
        if (next >= selectedDuration * 60) {
          handleStop(true);
        }
        return next;
      });
    }, 1000);
  };

  const handleStop = (naturalEnd = false) => {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    cleanupAudio();
    
    // Only prompt to save if they listened for at least 30s or finished naturally
    if (naturalEnd || elapsed >= 30) {
      setShowSavePrompt(true);
    } else {
      setElapsed(0);
    }
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-4 py-8 overflow-y-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 w-full max-w-3xl">
        <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">
          ← Return
        </button>
        <div className="text-4xl mb-3 text-glow-gold">🪷</div>
        <h1 className="text-4xl md:text-5xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>
          The Sound Bath
        </h1>
        <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
          Bathe in the frequencies of the universe.
        </p>
      </motion.div>

      {!isRunning && !showSavePrompt && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-3xl space-y-6">
          <div className="cosmic-card rounded-xl p-6">
            <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-4 text-center">
              Select Solfeggio Frequency
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {FREQUENCIES.map(f => (
                <button
                  key={f.freq}
                  onClick={() => setSelectedFreq(f)}
                  className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all cursor-pointer ${selectedFreq.freq === f.freq ? "bg-purple-800/40 border-purple-400" : "bg-black/20 border-purple-500/20 hover:border-purple-400/50"}`}
                >
                  <span className="text-lg font-bold mb-1" style={{ color: f.color }}>{f.freq}</span>
                  <span className="text-[9px] uppercase tracking-widest text-purple-300/60 text-center leading-tight">
                    {f.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="cosmic-card rounded-xl p-6">
              <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-4 text-center">
                Duration
              </label>
              <div className="flex flex-wrap gap-2 justify-center">
                {DURATIONS.map(d => (
                  <button
                    key={d}
                    onClick={() => setSelectedDuration(d)}
                    className={`px-4 py-2 rounded-lg border text-sm font-mono transition-all cursor-pointer ${selectedDuration === d ? "bg-purple-800/40 border-purple-400 text-purple-100" : "bg-black/20 border-purple-500/20 text-purple-400/60 hover:text-purple-200"}`}
                  >
                    {d}m
                  </button>
                ))}
              </div>
            </div>

            <div className="cosmic-card rounded-xl p-6">
              <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-4 text-center">
                Nature Layers (Optional)
              </label>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setNatureSound(natureSound === "rain" ? null : "rain")}
                  className={`px-4 py-2 rounded-lg border text-sm transition-all cursor-pointer ${natureSound === "rain" ? "bg-purple-800/40 border-purple-400 text-purple-100" : "bg-black/20 border-purple-500/20 text-purple-400/60 hover:text-purple-200"}`}
                >
                  🌧 Rain
                </button>
                <button
                  onClick={() => setNatureSound(natureSound === "ocean" ? null : "ocean")}
                  className={`px-4 py-2 rounded-lg border text-sm transition-all cursor-pointer ${natureSound === "ocean" ? "bg-purple-800/40 border-purple-400 text-purple-100" : "bg-black/20 border-purple-500/20 text-purple-400/60 hover:text-purple-200"}`}
                >
                  🌊 Ocean
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-8">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleStart}
              className="px-12 py-4 rounded-full font-cinzel text-lg tracking-widest uppercase cursor-pointer transition-all"
              style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}
            >
              Begin Session
            </motion.button>
          </div>
        </motion.div>
      )}

      {isRunning && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center flex-1 w-full max-w-md">
          <div className="relative flex items-center justify-center mb-12" style={{ width: 300, height: 300 }}>
            {/* Visual pulsing effect */}
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 4, ease: "easeInOut", repeat: Infinity }}
              className="absolute inset-0 rounded-full blur-xl"
              style={{ background: `radial-gradient(circle, ${selectedFreq.color}40 0%, transparent 70%)` }}
            />
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
              className="relative z-10 w-48 h-48 rounded-full flex flex-col items-center justify-center border border-white/10"
              style={{ background: `${selectedFreq.color}10`, boxShadow: `0 0 40px ${selectedFreq.color}30` }}
            >
              <div className="text-4xl font-bold font-mono mb-2" style={{ color: selectedFreq.color }}>
                {selectedFreq.freq}
              </div>
              <div className="text-xs uppercase tracking-widest text-purple-200/60">
                {selectedFreq.label}
              </div>
            </motion.div>
          </div>

          <div className="text-4xl font-mono text-purple-200 mb-8 font-light">
            {formatTime(selectedDuration * 60 - elapsed)}
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleStop(false)}
            className="px-8 py-3 rounded-full text-sm tracking-widest uppercase cursor-pointer border border-purple-500/40 text-purple-300 hover:bg-purple-900/30 transition-all"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            End Early
          </motion.button>
        </motion.div>
      )}

      {showSavePrompt && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg cosmic-card rounded-xl p-8 text-center">
          <h2 className="text-2xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel', serif" }}>Session Complete</h2>
          <p className="text-sm text-purple-300/60 mb-6">
            You bathed in {selectedFreq.freq}Hz for {Math.round(elapsed / 60)} minutes.
          </p>
          
          <textarea
            value={feltNote}
            onChange={(e) => setFeltNote(e.target.value)}
            placeholder="How do you feel right now? (Optional)"
            className="w-full h-24 bg-black/20 text-purple-100 border border-purple-500/20 rounded-lg px-4 py-3 text-sm placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50 resize-none mb-6"
          />

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => {
                setShowSavePrompt(false);
                setElapsed(0);
              }}
              className="px-6 py-3 rounded-xl text-sm tracking-widest uppercase cursor-pointer border border-purple-500/40 text-purple-400 hover:text-purple-300 transition-all"
            >
              Discard
            </button>
            <button
              onClick={() => {
                createSession({
                  data: {
                    frequency: selectedFreq.freq,
                    durationMinutes: Math.round(elapsed / 60),
                    natureSound,
                    feltNote: feltNote.trim() || undefined
                  }
                });
              }}
              disabled={isSaving}
              className="px-6 py-3 rounded-xl text-sm tracking-widest uppercase cursor-pointer transition-all disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff" }}
            >
              {isSaving ? "Saving..." : "Save Session"}
            </button>
          </div>
        </motion.div>
      )}

      {!isRunning && !showSavePrompt && sessions.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-3xl mt-16 space-y-4">
          <h2 className="text-xl font-cinzel text-purple-200 text-center mb-6" style={{ fontFamily: "'Cinzel', serif" }}>
            Past Resonances
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {sessions.map(session => (
              <div key={session.id} className="bg-black/30 border border-purple-500/10 rounded-lg p-4 flex flex-col justify-between">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="text-xl font-bold mr-2" style={{ color: FREQUENCIES.find(f => f.freq === session.frequency)?.color || "#c4b5fd" }}>
                      {session.frequency}Hz
                    </span>
                    <span className="text-xs text-purple-400/60 uppercase tracking-widest">{session.durationMinutes}m</span>
                  </div>
                  {session.natureSound && (
                    <span className="text-xs px-2 py-1 rounded bg-purple-900/40 text-purple-300 border border-purple-500/20">
                      {session.natureSound}
                    </span>
                  )}
                </div>
                {session.feltNote && (
                  <p className="text-sm text-purple-200/80 italic mt-2 border-t border-purple-500/10 pt-2" style={{ fontFamily: "'Crimson Pro', serif" }}>
                    "{session.feltNote}"
                  </p>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
