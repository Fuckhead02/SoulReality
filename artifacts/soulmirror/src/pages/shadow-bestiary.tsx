import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const API = import.meta.env.BASE_URL.replace(/\/$/, "");

type Creature = {
  id: number; aspect: string; name: string; creatureType: string;
  appearance: string; backstory: string; gift: string;
  emoji: string; color: string; integrated: boolean; createdAt: string;
};

export default function ShadowBestiaryPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [aspect, setAspect] = useState("");
  const [selected, setSelected] = useState<Creature | null>(null);
  const [generating, setGenerating] = useState(false);

  const { data: creatures = [] } = useQuery<Creature[]>({
    queryKey: ["shadow-bestiary"],
    queryFn: async () => { const r = await fetch(`${API}/api/shadow-bestiary`); return r.json() as Promise<Creature[]>; },
  });

  const generate = useMutation({
    mutationFn: async () => {
      setGenerating(true);
      const r = await fetch(`${API}/api/shadow-bestiary/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aspect: aspect.trim() }),
      });
      setGenerating(false);
      return r.json() as Promise<Creature>;
    },
    onSuccess: (c) => { qc.invalidateQueries({ queryKey: ["shadow-bestiary"] }); setAspect(""); setSelected(c); },
    onError: () => setGenerating(false),
  });

  const integrate = useMutation({
    mutationFn: async (id: number) => { await fetch(`${API}/api/shadow-bestiary/${id}/integrate`, { method: "PATCH" }); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["shadow-bestiary"] }); if (selected) setSelected((s) => s ? { ...s, integrated: true } : null); },
  });

  const del = useMutation({
    mutationFn: async (id: number) => { await fetch(`${API}/api/shadow-bestiary/${id}`, { method: "DELETE" }); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["shadow-bestiary"] }); setSelected(null); },
  });

  const examples = ["my tendency to disappear when things get hard", "the part of me that's always angry", "my fear of being truly seen", "the voice that says I'm not enough", "my creative self I've buried", "my difficulty asking for help"];

  return (
    <div className="min-h-screen px-4 py-8 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">← Return</button>
          <div className="text-4xl mb-2">🐉</div>
          <h1 className="text-4xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>Shadow Bestiary</h1>
          <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>Every shadow holds a creature. Every creature holds a gift.</p>
        </motion.div>

        {/* Generator */}
        <div className="cosmic-card rounded-xl p-6 mb-8">
          <h3 className="font-cinzel text-purple-200 mb-2 text-sm tracking-widest uppercase" style={{ fontFamily: "'Cinzel', serif" }}>Summon a Shadow Creature</h3>
          <p className="text-purple-300/50 text-sm mb-4" style={{ fontFamily: "'Crimson Pro', serif" }}>
            Describe a shadow aspect — a part of yourself you suppress, deny, or struggle with. The bestiary will give it form.
          </p>
          <textarea value={aspect} onChange={(e) => setAspect(e.target.value)}
            placeholder="e.g. 'my tendency to sabotage good things before they can hurt me'"
            rows={2} className="w-full bg-transparent border border-purple-500/20 rounded-lg px-4 py-3 text-sm text-purple-100 placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50 resize-none mb-3" />
          <div className="flex flex-wrap gap-2 mb-4">
            {examples.map((ex) => (
              <button key={ex} onClick={() => setAspect(ex)} className="text-xs px-2 py-1 rounded-full cursor-pointer transition-all text-purple-400/50 hover:text-purple-300"
                style={{ background: "#7c3aed15", border: "1px solid #7c3aed20" }}>
                {ex}
              </button>
            ))}
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => aspect.trim() && generate.mutate()} disabled={!aspect.trim() || generating}
            className="w-full py-3 rounded-xl font-cinzel text-sm tracking-widest uppercase cursor-pointer disabled:opacity-40 transition-all"
            style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}>
            {generating ? "Summoning from the depths…" : "🐉 Summon the Creature"}
          </motion.button>
        </div>

        {/* Bestiary grid */}
        {creatures.length > 0 && (
          <div>
            <h3 className="font-cinzel text-purple-300/60 text-xs tracking-widest uppercase mb-4" style={{ fontFamily: "'Cinzel', serif" }}>
              Your Bestiary — {creatures.length} {creatures.length === 1 ? "Creature" : "Creatures"}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
              {creatures.map((c) => (
                <motion.div key={c.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.03, y: -4 }} onClick={() => setSelected(c)}
                  className={`cosmic-card rounded-xl p-4 text-center cursor-pointer transition-all ${c.integrated ? "opacity-60" : ""} ${selected?.id === c.id ? "ring-1" : ""}`}
                  style={{ borderColor: selected?.id === c.id ? c.color : "transparent" }}>
                  <div className="text-3xl mb-2" style={{ filter: c.integrated ? "grayscale(0.7)" : `drop-shadow(0 0 8px ${c.color})` }}>{c.emoji}</div>
                  <div className="text-xs font-cinzel text-purple-100 mb-1 leading-tight" style={{ fontFamily: "'Cinzel', serif" }}>{c.name}</div>
                  <div className="text-xs text-purple-400/50">{c.creatureType}</div>
                  {c.integrated && <div className="text-xs mt-1 text-emerald-400/60">✓ Integrated</div>}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {creatures.length === 0 && !generating && (
          <div className="text-center py-8 text-purple-300/30" style={{ fontFamily: "'Crimson Pro', serif" }}>
            <p>Your bestiary is empty. Every shadow you name becomes a creature with a gift inside.</p>
          </div>
        )}
      </div>

      {/* Creature Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setSelected(null)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl p-6 max-w-lg w-full relative overflow-hidden"
              style={{ background: `radial-gradient(circle at 20% 20%, ${selected.color}25, #0a0520)`, border: `1px solid ${selected.color}40` }}>
              <button onClick={() => setSelected(null)} className="absolute top-4 right-4 text-purple-400/40 hover:text-purple-300 cursor-pointer">✕</button>

              <div className="text-center mb-5">
                <div className="text-5xl mb-3" style={{ filter: `drop-shadow(0 0 16px ${selected.color})` }}>{selected.emoji}</div>
                <h2 className="text-2xl font-cinzel text-purple-100 mb-1" style={{ fontFamily: "'Cinzel', serif" }}>{selected.name}</h2>
                <div className="text-xs tracking-widest uppercase mb-3" style={{ color: selected.color, fontFamily: "'Cinzel', serif" }}>{selected.creatureType}</div>
                <div className="text-xs px-3 py-1 rounded-full inline-block" style={{ background: selected.color + "20", color: selected.color }}>
                  Shadow of: {selected.aspect}
                </div>
              </div>

              <div className="space-y-4 text-sm" style={{ fontFamily: "'Crimson Pro', serif" }}>
                <div>
                  <div className="text-xs tracking-widest uppercase text-purple-300/40 mb-1" style={{ fontFamily: "'Cinzel', serif" }}>Appearance</div>
                  <p className="text-purple-200/80 leading-relaxed">{selected.appearance}</p>
                </div>
                <div>
                  <div className="text-xs tracking-widest uppercase text-purple-300/40 mb-1" style={{ fontFamily: "'Cinzel', serif" }}>Origin</div>
                  <p className="text-purple-200/80 leading-relaxed">{selected.backstory}</p>
                </div>
                <div className="rounded-xl p-3" style={{ background: selected.color + "15", border: `1px solid ${selected.color}30` }}>
                  <div className="text-xs tracking-widest uppercase mb-1" style={{ color: selected.color, fontFamily: "'Cinzel', serif" }}>✨ The Hidden Gift</div>
                  <p className="leading-relaxed" style={{ color: selected.color }}>{selected.gift}</p>
                </div>
              </div>

              <div className="flex gap-3 mt-5">
                {!selected.integrated && (
                  <motion.button whileTap={{ scale: 0.97 }} onClick={() => integrate.mutate(selected.id)}
                    className="flex-1 py-2 rounded-xl text-xs font-cinzel tracking-widest uppercase cursor-pointer transition-all"
                    style={{ background: selected.color + "30", color: selected.color, border: `1px solid ${selected.color}40`, fontFamily: "'Cinzel', serif" }}>
                    ✓ Mark Integrated
                  </motion.button>
                )}
                <button onClick={() => del.mutate(selected.id)} className="px-4 py-2 rounded-xl text-xs text-red-400/40 hover:text-red-400/70 transition-colors cursor-pointer">
                  Release
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
