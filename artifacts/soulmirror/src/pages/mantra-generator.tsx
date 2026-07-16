import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGenerateMantras,
  useListMantras,
  useSetMantraFavorite,
  useDeleteMantra,
  getListMantrasQueryKey,
} from "@workspace/api-client-react";
import type { Mantra } from "@workspace/api-client-react";

export default function MantraGeneratorPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [inputText, setInputText] = useState("");
  const [looping, setLooping] = useState<{ id: string; text: string; interval: number } | null>(null);
  const [speakingNow, setSpeakingNow] = useState<string | null>(null);

  const { data: mantras = [], isLoading: isLoadingMantras } = useListMantras();

  const { mutate: generate, isPending: isGenerating } = useGenerateMantras({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMantrasQueryKey() });
        setInputText("");
      },
    },
  });

  const { mutate: setFavorite } = useSetMantraFavorite({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListMantrasQueryKey() }),
    },
  });

  const { mutate: deleteMantra } = useDeleteMantra({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListMantrasQueryKey() }),
    },
  });

  useEffect(() => {
    let intervalId: number | undefined;
    if (looping) {
      const play = () => {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(looping.text);
        u.rate = 0.85;
        u.pitch = 0.9;
        u.onstart = () => setSpeakingNow(looping.id);
        u.onend = () => setSpeakingNow(null);
        window.speechSynthesis.speak(u);
      };
      play();
      intervalId = window.setInterval(play, looping.interval * 1000);
    }
    return () => {
      clearInterval(intervalId);
      window.speechSynthesis.cancel();
      setSpeakingNow(null);
    };
  }, [looping]);

  const handlePlayOnce = (id: string, text: string) => {
    if (looping?.id === id) setLooping(null);
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.85;
    u.pitch = 0.9;
    u.onstart = () => setSpeakingNow(id);
    u.onend = () => setSpeakingNow(null);
    window.speechSynthesis.speak(u);
  };

  const handleToggleLoop = (id: string, text: string, interval: number) => {
    if (looping?.id === id) {
      setLooping(null);
    } else {
      setLooping({ id, text, interval });
    }
  };

  const sortedMantras = [...mantras].sort((a, b) => {
    if (a.isFavorite === b.isFavorite) return (b.id || 0) - (a.id || 0);
    return a.isFavorite ? -1 : 1;
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-4 py-8 overflow-y-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 w-full max-w-3xl">
        <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">
          ← Return
        </button>
        <div className="text-4xl mb-3 text-glow-gold">📿</div>
        <h1 className="text-4xl md:text-5xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>
          Mantra Generator
        </h1>
        <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
          Distill your struggle into sacred sound.
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl mb-12 space-y-4">
        <div className="cosmic-card rounded-xl p-5">
          <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-3">
            What is weighing on your soul?
          </label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full h-32 bg-transparent text-purple-100 border border-purple-500/20 rounded-lg px-4 py-3 text-sm placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50 resize-none"
            placeholder="I am feeling overwhelmed by..."
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => generate({ data: { inputText } })}
          disabled={!inputText.trim() || isGenerating}
          className="w-full py-4 rounded-xl font-cinzel text-sm tracking-widest uppercase cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}
        >
          {isGenerating ? "Transmuting..." : "✦ Generate Mantras"}
        </motion.button>
      </motion.div>

      {sortedMantras.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-3xl space-y-8">
          <h2 className="text-2xl font-cinzel text-purple-200 text-center mb-6" style={{ fontFamily: "'Cinzel', serif" }}>
            Your Archive of Sound
          </h2>
          {sortedMantras.map((mantra) => (
            <div key={mantra.id} className="cosmic-card rounded-xl p-6 relative overflow-hidden group">
              <div className="absolute top-4 right-4 flex gap-2">
                <button
                  onClick={() => setFavorite({ id: mantra.id, data: { isFavorite: !mantra.isFavorite } })}
                  className={`text-lg transition-colors ${mantra.isFavorite ? "text-yellow-400" : "text-purple-400/30 hover:text-purple-300"}`}
                >
                  {mantra.isFavorite ? "★" : "☆"}
                </button>
                <button
                  onClick={() => deleteMantra({ id: mantra.id })}
                  className="text-lg text-purple-400/30 hover:text-red-400 transition-colors"
                >
                  ×
                </button>
              </div>

              <div className="mb-4 pr-16">
                <p className="text-xs text-purple-400/50 uppercase tracking-widest mb-1">Original Spark</p>
                <p className="text-sm text-purple-200/70 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
                  "{mantra.inputText}"
                </p>
              </div>

              <div className="space-y-6 mt-6">
                <MantraDisplay
                  type="Short"
                  idPrefix={`short-${mantra.id}`}
                  text={mantra.shortMantra}
                  looping={looping}
                  speakingNow={speakingNow}
                  onPlay={handlePlayOnce}
                  onLoop={handleToggleLoop}
                />
                <MantraDisplay
                  type="Medium"
                  idPrefix={`med-${mantra.id}`}
                  text={mantra.mediumMantra}
                  looping={looping}
                  speakingNow={speakingNow}
                  onPlay={handlePlayOnce}
                  onLoop={handleToggleLoop}
                />
                <MantraDisplay
                  type="Long"
                  idPrefix={`long-${mantra.id}`}
                  text={mantra.longMantra}
                  looping={looping}
                  speakingNow={speakingNow}
                  onPlay={handlePlayOnce}
                  onLoop={handleToggleLoop}
                />
              </div>

              <div className="mt-6 pt-4 border-t border-purple-500/20">
                <p className="text-xs text-purple-400/50 uppercase tracking-widest mb-2">Meaning</p>
                <p className="text-sm text-purple-100/80 leading-relaxed" style={{ fontFamily: "'Crimson Pro', serif" }}>
                  {mantra.explanation}
                </p>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

function MantraDisplay({
  type,
  idPrefix,
  text,
  looping,
  speakingNow,
  onPlay,
  onLoop,
}: {
  type: string;
  idPrefix: string;
  text: string;
  looping: { id: string; text: string; interval: number } | null;
  speakingNow: string | null;
  onPlay: (id: string, text: string) => void;
  onLoop: (id: string, text: string, interval: number) => void;
}) {
  const isLoopingHere = looping?.id === idPrefix;
  const isSpeakingHere = speakingNow === idPrefix;

  return (
    <div className={`p-4 rounded-lg border transition-all ${isSpeakingHere ? "bg-purple-900/40 border-purple-400/50" : "bg-black/20 border-purple-500/10"}`}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex-1">
          <p className="text-[10px] text-purple-400/50 uppercase tracking-widest mb-1">{type}</p>
          <motion.p
            animate={{ scale: isSpeakingHere ? 1.02 : 1, color: isSpeakingHere ? "#e9d5ff" : "#d8b4fe" }}
            className="text-base sm:text-lg"
            style={{ fontFamily: "'Crimson Pro', serif" }}
          >
            {text}
          </motion.p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPlay(idPrefix, text)}
            className="px-3 py-1.5 rounded-md bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 text-xs tracking-widest uppercase transition-colors"
          >
            ▶ Play
          </button>
          
          <div className="flex bg-black/40 rounded-md overflow-hidden border border-purple-500/20">
            <button
              onClick={() => onLoop(idPrefix, text, 10)}
              className={`px-2 py-1.5 text-[10px] tracking-widest uppercase transition-colors ${isLoopingHere && looping.interval === 10 ? "bg-purple-600 text-white" : "text-purple-400/70 hover:bg-purple-500/20"}`}
            >
              10s
            </button>
            <button
              onClick={() => onLoop(idPrefix, text, 30)}
              className={`px-2 py-1.5 text-[10px] tracking-widest uppercase transition-colors ${isLoopingHere && looping.interval === 30 ? "bg-purple-600 text-white" : "text-purple-400/70 hover:bg-purple-500/20"}`}
            >
              30s
            </button>
            <button
              onClick={() => onLoop(idPrefix, text, 60)}
              className={`px-2 py-1.5 text-[10px] tracking-widest uppercase transition-colors ${isLoopingHere && looping.interval === 60 ? "bg-purple-600 text-white" : "text-purple-400/70 hover:bg-purple-500/20"}`}
            >
              60s
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
