import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { ORACLE_CARDS, drawCards, type OracleCard } from "@/lib/oracle-cards";

type DrawnCard = OracleCard & { reversed: boolean };
type Spread = "single" | "three" | "five";
type DeckType = "archetype" | "shadow" | "gift" | "all";

const SPREAD_LABELS: Record<Spread, string[]> = {
  single: ["Core Message"],
  three: ["Past", "Present", "Future"],
  five: ["Situation", "Challenge", "Hidden", "Advice", "Outcome"],
};

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function OraclePage() {
  const [, setLocation] = useLocation();
  const [spread, setSpread] = useState<Spread>("three");
  const [deck, setDeck] = useState<DeckType>("archetype");
  const [drawn, setDrawn] = useState<DrawnCard[]>([]);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [question, setQuestion] = useState("");
  const [interpretation, setInterpretation] = useState("");
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState<"setup" | "spread" | "interpret">("setup");

  const counts: Record<Spread, number> = { single: 1, three: 3, five: 5 };

  const handleDraw = () => {
    const cards = drawCards(counts[spread], deck);
    setDrawn(cards);
    setRevealed(new Array(counts[spread]).fill(false));
    setInterpretation("");
    setPhase("spread");
  };

  const revealCard = (i: number) => {
    setRevealed((prev) => { const n = [...prev]; n[i] = true; return n; });
  };

  const allRevealed = revealed.length > 0 && revealed.every(Boolean);

  const handleInterpret = async () => {
    setLoading(true);
    setPhase("interpret");
    const profile = localStorage.getItem("sm_profile_snapshot") ?? "";
    try {
      const res = await fetch(`${API_BASE}/api/oracle/interpret`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cards: drawn.map((c) => ({ name: c.name, keywords: c.keywords, reversed: c.reversed })), spread, question: question || undefined, profileSnapshot: profile || undefined }),
      });
      const data = await res.json() as { interpretation: string };
      setInterpretation(data.interpretation);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setPhase("setup"); setDrawn([]); setRevealed([]); setInterpretation(""); setQuestion(""); };

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8 overflow-y-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 w-full max-w-4xl">
        <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">← Return</button>
        <div className="text-4xl mb-3">🃏</div>
        <h1 className="text-4xl md:text-5xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>The Oracle Deck</h1>
        <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>Draw from the sacred archive. Let the symbols speak.</p>
      </motion.div>

      {phase === "setup" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl space-y-6">
          {/* Question */}
          <div className="cosmic-card rounded-xl p-5">
            <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-2">Your Question (optional)</label>
            <input value={question} onChange={(e) => setQuestion(e.target.value)}
              placeholder="What do I need to know right now..."
              className="w-full bg-transparent text-purple-100 border border-purple-500/20 rounded-lg px-4 py-2 text-sm placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50" />
          </div>

          {/* Deck */}
          <div className="cosmic-card rounded-xl p-5">
            <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-3">Choose Deck</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(["archetype", "shadow", "gift", "all"] as DeckType[]).map((d) => (
                <button key={d} onClick={() => setDeck(d)}
                  className={`py-2 px-3 rounded-lg text-xs font-cinzel transition-all cursor-pointer ${deck === d ? "bg-purple-700/40 text-purple-200 ring-1 ring-purple-400" : "text-purple-400/60 hover:text-purple-300"}`}
                  style={{ fontFamily: "'Cinzel', serif" }}>
                  {d === "archetype" ? "✦ Archetype" : d === "shadow" ? "🌑 Shadow" : d === "gift" ? "✨ Gift" : "🌌 Full Deck"}
                </button>
              ))}
            </div>
          </div>

          {/* Spread */}
          <div className="cosmic-card rounded-xl p-5">
            <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-3">Choose Spread</label>
            <div className="grid grid-cols-3 gap-3">
              {(["single", "three", "five"] as Spread[]).map((s) => (
                <button key={s} onClick={() => setSpread(s)}
                  className={`py-3 rounded-xl text-center transition-all cursor-pointer ${spread === s ? "bg-purple-700/40 ring-1 ring-purple-400" : "cosmic-card hover:bg-purple-900/30"}`}>
                  <div className="text-xl mb-1">{s === "single" ? "⊙" : s === "three" ? "⊙⊙⊙" : "⊙⊙⊙⊙⊙"}</div>
                  <div className="text-xs text-purple-300/70 font-cinzel" style={{ fontFamily: "'Cinzel', serif" }}>
                    {s === "single" ? "Single" : s === "three" ? "3 Card" : "5 Card"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleDraw}
            className="w-full py-4 rounded-xl font-cinzel text-sm tracking-widest uppercase cursor-pointer transition-all"
            style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}>
            🃏 Shuffle & Draw
          </motion.button>
        </motion.div>
      )}

      {phase === "spread" && drawn.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-4xl">
          <div className={`grid gap-4 mb-8 ${drawn.length === 1 ? "grid-cols-1 max-w-xs mx-auto" : drawn.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-5"}`}>
            {drawn.map((card, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="text-xs tracking-widest uppercase text-purple-300/40" style={{ fontFamily: "'Cinzel', serif" }}>
                  {SPREAD_LABELS[spread][i]}
                </div>
                <motion.div whileHover={!revealed[i] ? { scale: 1.03 } : {}}
                  onClick={() => !revealed[i] && revealCard(i)}
                  className="relative cursor-pointer"
                  style={{ perspective: 600, width: 140, height: 210 }}>
                  <motion.div animate={{ rotateY: revealed[i] ? 0 : 180 }}
                    transition={{ duration: 0.7, ease: "easeInOut" }}
                    style={{ transformStyle: "preserve-3d", width: "100%", height: "100%" }}>
                    {/* Front */}
                    <div className="absolute inset-0 rounded-xl flex flex-col items-center justify-center p-3 text-center"
                      style={{ backfaceVisibility: "hidden", background: `radial-gradient(circle at 30% 30%, ${card.color}30, #1a0a3a)`, border: `1px solid ${card.color}40` }}>
                      <div className="text-3xl mb-2" style={{ filter: `drop-shadow(0 0 8px ${card.color})` }}>{card.symbol}</div>
                      <div className="text-xs font-cinzel text-purple-100 mb-1" style={{ fontFamily: "'Cinzel', serif" }}>{card.name}</div>
                      {card.reversed && <div className="text-xs text-purple-400/40">↓ Reversed</div>}
                      <div className="flex flex-wrap gap-1 mt-2 justify-center">
                        {card.keywords.slice(0, 2).map((k) => (
                          <span key={k} className="text-xs px-1 py-0.5 rounded" style={{ background: card.color + "20", color: card.color }}>
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                    {/* Back */}
                    <div className="absolute inset-0 rounded-xl flex items-center justify-center"
                      style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)", background: "radial-gradient(circle, #2d1b69, #0a0520)", border: "1px solid #7c3aed30" }}>
                      <div className="text-4xl opacity-30">✦</div>
                    </div>
                  </motion.div>
                </motion.div>
                {revealed[i] && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-purple-300/60 text-center max-w-[140px]" style={{ fontFamily: "'Crimson Pro', serif" }}>
                    {card.reversed ? card.reversedMeaning.slice(0, 60) + "…" : card.meaning.slice(0, 60) + "…"}
                  </motion.p>
                )}
              </div>
            ))}
          </div>

          {!allRevealed && (
            <p className="text-center text-purple-300/40 text-sm italic mb-4" style={{ fontFamily: "'Crimson Pro', serif" }}>
              Click each card to reveal it
            </p>
          )}

          {allRevealed && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-4 justify-center">
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={handleInterpret}
                className="px-8 py-3 rounded-full font-cinzel text-sm tracking-widest uppercase cursor-pointer"
                style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}>
                ✦ Receive Interpretation
              </motion.button>
              <motion.button whileHover={{ scale: 1.04 }} onClick={reset}
                className="px-6 py-3 rounded-full font-cinzel text-sm tracking-widest uppercase cursor-pointer text-purple-400/60 hover:text-purple-300 transition-colors"
                style={{ fontFamily: "'Cinzel', serif" }}>
                Draw Again
              </motion.button>
            </motion.div>
          )}
        </motion.div>
      )}

      {phase === "interpret" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl">
          <div className="flex flex-wrap gap-3 justify-center mb-6">
            {drawn.map((c, i) => (
              <div key={i} className="flex items-center gap-1 px-2 py-1 rounded-full text-xs" style={{ background: c.color + "20", color: c.color }}>
                <span>{c.symbol}</span><span>{c.name}</span>{c.reversed && <span>↓</span>}
              </div>
            ))}
          </div>

          <div className="cosmic-card rounded-xl p-6 mb-6">
            {loading ? (
              <div className="flex items-center gap-3 text-purple-300/60">
                <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }}>✦</motion.span>
                <span style={{ fontFamily: "'Crimson Pro', serif" }}>The oracle gazes into the cards…</span>
              </div>
            ) : (
              <p className="text-purple-100/90 leading-relaxed whitespace-pre-wrap" style={{ fontFamily: "'Crimson Pro', serif", fontSize: "1.05rem" }}>
                {interpretation}
              </p>
            )}
          </div>

          <div className="flex gap-4 justify-center">
            <motion.button whileHover={{ scale: 1.04 }} onClick={reset}
              className="px-8 py-3 rounded-full font-cinzel text-sm tracking-widest uppercase cursor-pointer"
              style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}>
              Draw Again
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
