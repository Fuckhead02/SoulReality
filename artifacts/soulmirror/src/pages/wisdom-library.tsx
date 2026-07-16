import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { WISDOM_LIBRARY, TRADITIONS, THEMES, getDailyWisdom, type WisdomEntry } from "@/lib/wisdom";

export default function WisdomLibraryPage() {
  const [, setLocation] = useLocation();
  const [tradition, setTradition] = useState("All");
  const [theme, setTheme] = useState("All");
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem("sm_saved_wisdom") ?? "[]") as number[]; } catch { return []; }
  });
  const [showSaved, setShowSaved] = useState(false);
  const daily = getDailyWisdom();

  const filtered = useMemo(() => {
    return WISDOM_LIBRARY.filter((w) => {
      if (showSaved && !saved.includes(w.id)) return false;
      if (tradition !== "All" && w.tradition !== tradition) return false;
      if (theme !== "All" && w.theme !== theme) return false;
      if (search && !w.quote.toLowerCase().includes(search.toLowerCase()) && !w.author.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [tradition, theme, search, showSaved, saved]);

  const toggleSave = (id: number) => {
    const updated = saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id];
    setSaved(updated);
    localStorage.setItem("sm_saved_wisdom", JSON.stringify(updated));
  };

  const GUIDE_COLORS: Record<string, string> = {
    stoic: "#94a3b8", nurturing: "#34d399", coach: "#f97316",
    astrologer: "#a78bfa", alchemist: "#fb7185", poet: "#fbbf24",
  };

  return (
    <div className="min-h-screen px-4 py-8 overflow-y-auto">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">← Return</button>
          <div className="text-4xl mb-2">📚</div>
          <h1 className="text-4xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>Wisdom Library</h1>
          <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>The accumulated light of centuries. Yours to carry.</p>
        </motion.div>

        {/* Daily Wisdom */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="cosmic-card rounded-2xl p-6 mb-6 relative overflow-hidden"
          style={{ background: "radial-gradient(circle at 10% 50%, #7c3aed20, #0a0520)" }}>
          <div className="text-xs tracking-widest uppercase text-purple-300/40 mb-3" style={{ fontFamily: "'Cinzel', serif" }}>✦ Today's Wisdom</div>
          <blockquote className="text-lg text-purple-100 leading-relaxed mb-3 italic" style={{ fontFamily: "'Crimson Pro', serif", fontSize: "1.2rem" }}>
            "{daily.quote}"
          </blockquote>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-purple-300/70">— {daily.author}</div>
              <div className="text-xs text-purple-400/40">{daily.tradition}</div>
            </div>
            <button onClick={() => toggleSave(daily.id)}
              className={`text-lg transition-all cursor-pointer ${saved.includes(daily.id) ? "scale-110" : "opacity-40 hover:opacity-70"}`}>
              {saved.includes(daily.id) ? "⭐" : "☆"}
            </button>
          </div>
        </motion.div>

        {/* Filters */}
        <div className="cosmic-card rounded-xl p-4 mb-5 space-y-3">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search quotes or authors…"
            className="w-full bg-transparent border border-purple-500/20 rounded-lg px-4 py-2 text-sm text-purple-100 placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50" />
          <div className="flex flex-wrap gap-2">
            {TRADITIONS.map((t) => (
              <button key={t} onClick={() => setTradition(t)}
                className={`px-3 py-1 rounded-full text-xs cursor-pointer transition-all ${tradition === t ? "bg-purple-700/50 text-purple-200 ring-1 ring-purple-400" : "text-purple-400/50 hover:text-purple-300"}`}
                style={{ fontFamily: "'Cinzel', serif" }}>
                {t}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-wrap gap-2 flex-1">
              {THEMES.slice(0, 6).map((t) => (
                <button key={t} onClick={() => setTheme(t)}
                  className={`px-2 py-0.5 rounded text-xs cursor-pointer transition-all ${theme === t ? "text-purple-200 bg-purple-800/40" : "text-purple-400/40 hover:text-purple-300"}`}>
                  {t}
                </button>
              ))}
            </div>
            <button onClick={() => setShowSaved((s) => !s)}
              className={`px-3 py-1 rounded-full text-xs cursor-pointer transition-all ${showSaved ? "bg-yellow-900/30 text-yellow-300" : "text-purple-400/50 hover:text-purple-300"}`}>
              ⭐ Saved ({saved.length})
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="text-xs text-purple-400/30 mb-4" style={{ fontFamily: "'Cinzel', serif" }}>
          {filtered.length} {filtered.length === 1 ? "passage" : "passages"}
        </div>

        <div className="space-y-4">
          <AnimatePresence>
            {filtered.map((w) => (
              <motion.div key={w.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="cosmic-card rounded-xl p-5 group relative">
                <div className="flex gap-2 mb-1">
                  <span className="text-xs px-2 py-0.5 rounded-full text-purple-400/50" style={{ background: "#7c3aed15" }}>{w.tradition}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full text-purple-400/50" style={{ background: "#7c3aed15" }}>{w.theme}</span>
                  {w.guideAffinity && (
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: (GUIDE_COLORS[w.guideAffinity] ?? "#7c3aed") + "20", color: GUIDE_COLORS[w.guideAffinity] ?? "#7c3aed" }}>
                      {w.guideAffinity}
                    </span>
                  )}
                </div>
                <blockquote className="text-purple-100/90 leading-relaxed mb-3 italic" style={{ fontFamily: "'Crimson Pro', serif", fontSize: "1.05rem" }}>
                  "{w.quote}"
                </blockquote>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-purple-300/50">— {w.author}</div>
                  <button onClick={() => toggleSave(w.id)}
                    className={`text-lg transition-all cursor-pointer ${saved.includes(w.id) ? "scale-110" : "opacity-0 group-hover:opacity-40 hover:!opacity-100"}`}>
                    {saved.includes(w.id) ? "⭐" : "☆"}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="text-center py-10 text-purple-300/30" style={{ fontFamily: "'Crimson Pro', serif" }}>
              No passages match your search. Try different filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
