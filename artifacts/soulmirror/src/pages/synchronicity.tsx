import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const API = import.meta.env.BASE_URL.replace(/\/$/, "");

const CATEGORIES = [
  { id: "numbers", label: "Numbers", emoji: "🔢", desc: "11:11, 333, repeating digits" },
  { id: "animals", label: "Animals", emoji: "🦉", desc: "Unexpected animal encounters" },
  { id: "dreams", label: "Dreams", emoji: "🌙", desc: "Dreams that came true" },
  { id: "songs", label: "Songs", emoji: "🎵", desc: "Songs that spoke to the moment" },
  { id: "names", label: "Names", emoji: "👤", desc: "Names that keep appearing" },
  { id: "encounters", label: "Encounters", emoji: "✨", desc: "Meaningful meetings" },
  { id: "books", label: "Words", emoji: "📖", desc: "Passages, quotes, signs" },
  { id: "other", label: "Other", emoji: "◉", desc: "Something else entirely" },
];

type Sync = { id: number; category: string; description: string; details: string | null; symbol: string | null; createdAt: string };

export default function SynchronicityPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [cat, setCat] = useState("encounters");
  const [desc, setDesc] = useState("");
  const [details, setDetails] = useState("");
  const [symbol, setSymbol] = useState("");

  const { data: syncs = [] } = useQuery<Sync[]>({
    queryKey: ["syncs"],
    queryFn: async () => {
      const r = await fetch(`${API}/api/synchronicities`);
      return r.json() as Promise<Sync[]>;
    },
  });

  const { data: patterns = [] } = useQuery<Array<{ category: string; count: number }>>({
    queryKey: ["sync-patterns"],
    queryFn: async () => {
      const r = await fetch(`${API}/api/synchronicities/patterns`);
      return r.json() as Promise<Array<{ category: string; count: number }>>;
    },
  });

  const add = useMutation({
    mutationFn: async () => {
      await fetch(`${API}/api/synchronicities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: cat, description: desc, details: details || undefined, symbol: symbol || undefined }),
      });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["syncs"] }); qc.invalidateQueries({ queryKey: ["sync-patterns"] }); setShowForm(false); setDesc(""); setDetails(""); setSymbol(""); },
  });

  const del = useMutation({
    mutationFn: async (id: number) => { await fetch(`${API}/api/synchronicities/${id}`, { method: "DELETE" }); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["syncs"] }); qc.invalidateQueries({ queryKey: ["sync-patterns"] }); },
  });

  const catInfo = (id: string) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[7]!;
  const grouped = syncs.reduce<Record<string, Sync[]>>((acc, s) => { (acc[s.category] ??= []).push(s); return acc; }, {});

  return (
    <div className="min-h-screen px-4 py-8 overflow-y-auto">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">← Return</button>
          <div className="text-4xl mb-2">🌙</div>
          <h1 className="text-4xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>Synchronicity Tracker</h1>
          <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>The universe speaks in symbols. You are listening.</p>
        </motion.div>

        {/* Patterns */}
        {patterns.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="cosmic-card rounded-xl p-5 mb-6">
            <h3 className="text-xs tracking-widest uppercase text-purple-300/50 mb-3" style={{ fontFamily: "'Cinzel', serif" }}>Patterns This Month</h3>
            <div className="flex flex-wrap gap-3">
              {patterns.sort((a, b) => b.count - a.count).map((p) => {
                const c = catInfo(p.category);
                return (
                  <div key={p.category} className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm" style={{ background: "#7c3aed20", border: "1px solid #7c3aed30" }}>
                    <span>{c.emoji}</span>
                    <span className="text-purple-200">{c.label}</span>
                    <span className="text-purple-400 font-bold">×{p.count}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Add button */}
        <div className="mb-6">
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setShowForm(true)}
            className="w-full py-3 rounded-xl font-cinzel text-sm tracking-widest uppercase cursor-pointer"
            style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}>
            + Log a Synchronicity
          </motion.button>
        </div>

        {/* Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="cosmic-card rounded-xl p-5 mb-6 overflow-hidden">
              <h3 className="font-cinzel text-purple-200 mb-4" style={{ fontFamily: "'Cinzel', serif" }}>Record the Sign</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                {CATEGORIES.map((c) => (
                  <button key={c.id} onClick={() => setCat(c.id)}
                    className={`py-2 px-2 rounded-lg text-xs text-center cursor-pointer transition-all ${cat === c.id ? "ring-1 ring-purple-400 bg-purple-700/40 text-purple-200" : "text-purple-400/60 hover:text-purple-300 cosmic-card"}`}>
                    <div>{c.emoji}</div><div>{c.label}</div>
                  </button>
                ))}
              </div>
              <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder={`What happened? (e.g. "Saw an owl three times today")`}
                className="w-full bg-transparent border border-purple-500/20 rounded-lg px-4 py-2 text-sm text-purple-100 placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50 mb-3" />
              <input value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="Symbol or number (optional, e.g. 11:11)"
                className="w-full bg-transparent border border-purple-500/20 rounded-lg px-4 py-2 text-sm text-purple-100 placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50 mb-3" />
              <textarea value={details} onChange={(e) => setDetails(e.target.value)} placeholder="What did it mean to you? What were you thinking about? (optional)"
                rows={2} className="w-full bg-transparent border border-purple-500/20 rounded-lg px-4 py-2 text-sm text-purple-100 placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50 resize-none mb-4" />
              <div className="flex gap-3">
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => desc.trim() && add.mutate()} disabled={!desc.trim() || add.isPending}
                  className="flex-1 py-2 rounded-lg text-sm font-cinzel cursor-pointer disabled:opacity-40 transition-all"
                  style={{ background: "#6d28d9", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}>
                  {add.isPending ? "Saving…" : "Record It"}
                </motion.button>
                <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-purple-400/60 hover:text-purple-300 transition-colors cursor-pointer">Cancel</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Entries */}
        {syncs.length === 0 && !showForm ? (
          <div className="text-center py-12 text-purple-300/40" style={{ fontFamily: "'Crimson Pro', serif" }}>
            <div className="text-5xl mb-4">◉</div>
            <p>No synchronicities logged yet. The universe is waiting for you to notice.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(grouped).map(([cat, entries]) => {
              const c = catInfo(cat);
              return (
                <div key={cat}>
                  <div className="flex items-center gap-2 text-xs tracking-widest uppercase text-purple-300/40 mb-2" style={{ fontFamily: "'Cinzel', serif" }}>
                    <span>{c.emoji}</span><span>{c.label}</span><span className="text-purple-500">— {entries.length} {entries.length === 1 ? "occurrence" : "occurrences"}</span>
                  </div>
                  {entries.map((s) => (
                    <motion.div key={s.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="cosmic-card rounded-xl p-4 mb-2 group relative">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {s.symbol && <span className="text-purple-400 font-bold text-sm">{s.symbol}</span>}
                            <p className="text-purple-100 text-sm">{s.description}</p>
                          </div>
                          {s.details && <p className="text-purple-300/50 text-xs" style={{ fontFamily: "'Crimson Pro', serif" }}>{s.details}</p>}
                          <p className="text-purple-400/30 text-xs mt-1">{new Date(s.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                        </div>
                        <button onClick={() => del.mutate(s.id)} className="opacity-0 group-hover:opacity-100 text-purple-400/30 hover:text-red-400/60 transition-all text-xs cursor-pointer">✕</button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
