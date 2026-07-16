import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const API = import.meta.env.BASE_URL.replace(/\/$/, "");

type Plant = { id: number; name: string; description: string; plantType: string; color: string; growthStage: number; lastWatered: string | null; waterings: number; createdAt: string };

const PLANT_EMOJI: Record<string, string[]> = {
  rose: ["🌱", "🌿", "🌹", "🌹", "🌹", "🌹"],
  willow: ["🌱", "🌿", "🌾", "🌾", "🌾", "🌲"],
  lotus: ["🌱", "🌿", "🪷", "🪷", "🪷", "🪷"],
  oak: ["🌱", "🌿", "🌳", "🌳", "🌳", "🌳"],
  lily: ["🌱", "🌿", "🌼", "🌼", "🌼", "🌼"],
  vine: ["🌱", "🌿", "🍃", "🍃", "🍃", "🌿"],
  fern: ["🌱", "🌿", "🌿", "🪴", "🪴", "🪴"],
  iris: ["🌱", "🌿", "💐", "💐", "💐", "💐"],
};

const GROWTH_LABELS = ["Seed", "Sprout", "Growing", "Blooming", "Flourishing", "Radiant"];
const AFFIRMATIONS = [
  "Your grief is proof of how deeply you loved.",
  "Tending this pain with care is an act of profound love.",
  "Grief is the garden where love endures.",
  "Every tear you've shed has watered this garden.",
  "You are allowed to grieve as long as grief needs you.",
  "What you mourn, you carry with you, always.",
];

export default function GriefGardenPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [wateredId, setWateredId] = useState<number | null>(null);
  const [affirmation] = useState(() => AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]!);

  const { data: plants = [] } = useQuery<Plant[]>({
    queryKey: ["grief-garden"],
    queryFn: async () => { const r = await fetch(`${API}/api/grief-garden`); return r.json() as Promise<Plant[]>; },
  });

  const add = useMutation({
    mutationFn: async () => {
      await fetch(`${API}/api/grief-garden`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name.trim(), description: desc.trim() }) });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["grief-garden"] }); setShowForm(false); setName(""); setDesc(""); },
  });

  const water = useMutation({
    mutationFn: async (id: number) => {
      setWateredId(id);
      const r = await fetch(`${API}/api/grief-garden/${id}/water`, { method: "POST" });
      return r.json() as Promise<Plant>;
    },
    onSuccess: () => { setTimeout(() => setWateredId(null), 1500); qc.invalidateQueries({ queryKey: ["grief-garden"] }); },
  });

  const del = useMutation({
    mutationFn: async (id: number) => { await fetch(`${API}/api/grief-garden/${id}`, { method: "DELETE" }); },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["grief-garden"] }),
  });

  const getEmoji = (p: Plant) => {
    const arr = PLANT_EMOJI[p.plantType] ?? PLANT_EMOJI.rose!;
    return arr[Math.min(p.growthStage, arr.length - 1)] ?? "🌱";
  };

  const canWaterToday = (p: Plant) => {
    if (!p.lastWatered) return true;
    const last = new Date(p.lastWatered);
    const now = new Date();
    return now.getTime() - last.getTime() > 6 * 60 * 60 * 1000;
  };

  return (
    <div className="min-h-screen px-4 py-8 overflow-y-auto">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">← Return</button>
          <div className="text-4xl mb-2">🌹</div>
          <h1 className="text-4xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>The Grief Garden</h1>
          <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>{affirmation}</p>
        </motion.div>

        {/* Garden visualization */}
        {plants.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="cosmic-card rounded-2xl p-6 mb-6 text-center"
            style={{ background: "radial-gradient(ellipse at bottom, #0d1a0d 0%, #0a0520 100%)", border: "1px solid #166534/30" }}>
            <div className="flex items-end justify-center gap-4 flex-wrap min-h-[80px]">
              {plants.map((p) => (
                <motion.div key={p.id} className="flex flex-col items-center gap-1"
                  animate={{ y: [0, -4, 0] }} transition={{ duration: 3 + p.id * 0.3, repeat: Infinity, ease: "easeInOut" }}>
                  <div className="text-xs text-purple-300/30 truncate max-w-[60px] text-center" style={{ fontFamily: "'Crimson Pro', serif" }}>{p.name}</div>
                  <div className="text-3xl" style={{ filter: `drop-shadow(0 0 6px ${p.color})` }}>{getEmoji(p)}</div>
                  <div className="w-8 h-px bg-green-900/50" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Add plant */}
        <div className="mb-6">
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setShowForm(true)}
            className="w-full py-3 rounded-xl font-cinzel text-sm tracking-widest uppercase cursor-pointer"
            style={{ background: "linear-gradient(135deg, #166534, #14532d)", color: "#86efac", fontFamily: "'Cinzel', serif" }}>
            🌱 Plant a New Seed
          </motion.button>
        </div>

        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="cosmic-card rounded-xl p-5 mb-6 overflow-hidden">
              <h3 className="font-cinzel text-purple-200 mb-1 text-sm" style={{ fontFamily: "'Cinzel', serif" }}>Name this loss</h3>
              <p className="text-purple-300/40 text-xs mb-4" style={{ fontFamily: "'Crimson Pro', serif" }}>
                It may be a person, a relationship, a version of yourself, a dream, a home — anything worth grieving.
              </p>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name the loss (e.g. 'My grandmother', 'The life I imagined')"
                className="w-full bg-transparent border border-purple-500/20 rounded-lg px-4 py-2 text-sm text-purple-100 placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50 mb-3" />
              <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What did this mean to you? What do you miss most?"
                rows={2} className="w-full bg-transparent border border-purple-500/20 rounded-lg px-4 py-2 text-sm text-purple-100 placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50 resize-none mb-4" />
              <div className="flex gap-3">
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => name.trim() && desc.trim() && add.mutate()} disabled={!name.trim() || !desc.trim() || add.isPending}
                  className="flex-1 py-2 rounded-lg text-sm font-cinzel cursor-pointer disabled:opacity-40"
                  style={{ background: "#166534", color: "#86efac", fontFamily: "'Cinzel', serif" }}>
                  {add.isPending ? "Planting…" : "Plant the Seed"}
                </motion.button>
                <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-purple-400/60 hover:text-purple-300 cursor-pointer">Cancel</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Plants */}
        {plants.length === 0 && !showForm ? (
          <div className="text-center py-12 text-purple-300/30" style={{ fontFamily: "'Crimson Pro', serif" }}>
            <div className="text-5xl mb-4">🌱</div>
            <p>Your garden is empty. Plant a seed for each loss you carry.</p>
            <p className="text-xs mt-2 text-purple-400/20">Grief tends to what we most loved.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {plants.map((p) => {
              const canWater = canWaterToday(p);
              const isWatering = wateredId === p.id;
              return (
                <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="cosmic-card rounded-xl p-5 group relative">
                  <div className="flex items-start gap-4">
                    <AnimatePresence>
                      {isWatering ? (
                        <motion.div key="watering" initial={{ scale: 1 }} animate={{ scale: [1, 1.4, 1], rotate: [0, -10, 10, 0] }} transition={{ duration: 0.8 }} className="text-3xl">
                          💧
                        </motion.div>
                      ) : (
                        <motion.div key="plant" className="text-3xl" style={{ filter: `drop-shadow(0 0 4px ${p.color})` }}>{getEmoji(p)}</motion.div>
                      )}
                    </AnimatePresence>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-cinzel text-purple-100 text-sm" style={{ fontFamily: "'Cinzel', serif" }}>{p.name}</h3>
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: p.color + "20", color: p.color }}>
                          {GROWTH_LABELS[p.growthStage] ?? "Growing"}
                        </span>
                      </div>
                      <p className="text-purple-300/60 text-sm mb-2" style={{ fontFamily: "'Crimson Pro', serif" }}>{p.description}</p>
                      <div className="flex items-center gap-4 text-xs text-purple-400/40">
                        <span>💧 Watered {p.waterings} {p.waterings === 1 ? "time" : "times"}</span>
                        {p.lastWatered && <span>Last: {new Date(p.lastWatered).toLocaleDateString()}</span>}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => canWater && water.mutate(p.id)} disabled={!canWater || water.isPending}
                        className="px-3 py-1.5 rounded-lg text-xs font-cinzel cursor-pointer disabled:opacity-40 transition-all"
                        style={{ background: "#166534" + (canWater ? "" : "60"), color: "#86efac", fontFamily: "'Cinzel', serif" }}>
                        {canWater ? "💧 Water" : "✓ Tended"}
                      </motion.button>
                      <button onClick={() => del.mutate(p.id)} className="opacity-0 group-hover:opacity-100 text-xs text-purple-400/30 hover:text-red-400/60 transition-all cursor-pointer">release</button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
