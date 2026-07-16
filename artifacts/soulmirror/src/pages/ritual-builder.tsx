import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";

const TEMPLATES = [
  { id: "new-moon", name: "New Moon Ritual", emoji: "🌑", intention: "Set intentions for the new cycle", steps: ["Light a white candle and sit in stillness for 3 breaths", "Write 3 intentions for this lunar cycle on paper", "Read each intention aloud to the universe", "Visualize each intention already fulfilled", "Close with a gratitude acknowledgment", "Let the candle burn for 10 minutes, then snuff (never blow)"] },
  { id: "full-moon", name: "Full Moon Release", emoji: "🌕", intention: "Release what no longer serves", steps: ["Sit outside or near a window where moonlight enters", "Write what you are releasing on paper", "Read each item aloud: 'I release you with love'", "Safely burn or tear up the paper", "Wash your hands to symbolize completion", "State: 'I am free. I am whole. I am open.'"] },
  { id: "morning", name: "Sacred Morning", emoji: "☀", intention: "Activate and align for the day", steps: ["Before touching your phone, take 10 deep breaths", "Set a single intention for the day", "Drink a full glass of water mindfully", "Move your body for 5 minutes", "Write 3 things you are grateful for", "Step into your day as if it is already going well"] },
  { id: "grief", name: "Grief Release", emoji: "🌊", intention: "Honor loss and tend your sorrow", steps: ["Create a safe, private space with gentle lighting", "Hold something that reminds you of what you grieve", "Allow yourself to cry if tears come — do not stop them", "Write a letter to what you have lost", "Read the letter aloud as an act of witness", "Place flowers or a candle as an offering to the memory"] },
  { id: "shadow", name: "Shadow Integration", emoji: "🌑", intention: "Meet and integrate your shadow", steps: ["Sit with a mirror in low light", "Breathe deeply until you feel settled", "Ask aloud: 'What part of me have I been denying?'", "Sit with whatever arises without judgment", "Write what you discovered without filtering", "Speak to your shadow self: 'I see you. I accept you.'"] },
  { id: "custom", name: "Custom Ritual", emoji: "✦", intention: "", steps: [] },
];

const ELEMENTS = [
  { id: "candle", name: "Candle", emoji: "🕯", desc: "Fire element — transformation & clarity" },
  { id: "water", name: "Water", emoji: "💧", desc: "Emotional cleansing & flow" },
  { id: "incense", name: "Incense", emoji: "💨", desc: "Air element — purification & intention" },
  { id: "crystal", name: "Crystal", emoji: "💎", desc: "Earth element — grounding & amplification" },
  { id: "journal", name: "Journal", emoji: "📖", desc: "Writing as sacred witness" },
  { id: "music", name: "Sacred Sound", emoji: "🎵", desc: "Frequency & resonance" },
  { id: "nature", name: "Nature Object", emoji: "🌿", desc: "Leaf, stone, flower — natural anchor" },
  { id: "mirror", name: "Mirror", emoji: "🪞", desc: "Self-reflection & shadow work" },
];

type Ritual = { templateId: string; name: string; intention: string; steps: string[]; elements: string[]; duration: number };
type SavedRitual = Ritual & { savedAt: string };

export default function RitualBuilderPage() {
  const [, setLocation] = useLocation();
  const [phase, setPhase] = useState<"build" | "active" | "saved">("build");
  const [templateId, setTemplateId] = useState("new-moon");
  const [intention, setIntention] = useState("");
  const [steps, setSteps] = useState<string[]>([]);
  const [elements, setElements] = useState<string[]>([]);
  const [customSteps, setCustomSteps] = useState<string[]>(["", "", ""]);
  const [activeStep, setActiveStep] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [stepDuration, setStepDuration] = useState(120);
  const [saved, setSaved] = useState<SavedRitual[]>(() => {
    try { return JSON.parse(localStorage.getItem("sm_rituals") ?? "[]") as SavedRitual[]; } catch { return []; }
  });
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const template = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0]!;

  useEffect(() => {
    if (templateId !== "custom") {
      setSteps(template.steps);
      setIntention(template.intention);
    }
  }, [templateId]);

  const activeSteps = templateId === "custom" ? customSteps.filter((s) => s.trim()) : steps;

  const startRitual = () => {
    setActiveStep(0);
    setElapsed(0);
    setPhase("active");
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  };

  const nextStep = () => {
    if (activeStep < activeSteps.length - 1) { setActiveStep((s) => s + 1); setElapsed(0); }
    else { completeRitual(); }
  };

  const completeRitual = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const ritual: SavedRitual = { templateId, name: template.name, intention: intention || template.intention, steps: activeSteps, elements, duration: elapsed, savedAt: new Date().toISOString() };
    const updated = [ritual, ...saved].slice(0, 10);
    setSaved(updated);
    localStorage.setItem("sm_rituals", JSON.stringify(updated));
    setPhase("saved");
  };

  const toggleElement = (id: string) => setElements((prev) => prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]);
  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="min-h-screen px-4 py-8 overflow-y-auto">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">← Return</button>
          <div className="text-4xl mb-2">🔮</div>
          <h1 className="text-4xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>Ritual Builder</h1>
          <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>Sacred ceremony, made personal.</p>
        </motion.div>

        <AnimatePresence mode="wait">
          {phase === "build" && (
            <motion.div key="build" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
              {/* Template */}
              <div className="cosmic-card rounded-xl p-5">
                <h3 className="font-cinzel text-xs tracking-widest uppercase text-purple-300/50 mb-3" style={{ fontFamily: "'Cinzel', serif" }}>Choose a Template</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {TEMPLATES.map((t) => (
                    <button key={t.id} onClick={() => setTemplateId(t.id)}
                      className={`py-3 px-3 rounded-xl text-center cursor-pointer transition-all ${templateId === t.id ? "ring-1 ring-purple-400 bg-purple-700/30" : "cosmic-card hover:bg-purple-900/20"}`}>
                      <div className="text-xl mb-1">{t.emoji}</div>
                      <div className="text-xs text-purple-200 font-cinzel leading-tight" style={{ fontFamily: "'Cinzel', serif" }}>{t.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Intention */}
              <div className="cosmic-card rounded-xl p-5">
                <h3 className="font-cinzel text-xs tracking-widest uppercase text-purple-300/50 mb-2" style={{ fontFamily: "'Cinzel', serif" }}>Intention</h3>
                <input value={intention || template.intention} onChange={(e) => setIntention(e.target.value)}
                  placeholder="What is the sacred purpose of this ritual?"
                  className="w-full bg-transparent border border-purple-500/20 rounded-lg px-4 py-2 text-sm text-purple-100 placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50" />
              </div>

              {/* Custom steps */}
              {templateId === "custom" && (
                <div className="cosmic-card rounded-xl p-5">
                  <h3 className="font-cinzel text-xs tracking-widest uppercase text-purple-300/50 mb-3" style={{ fontFamily: "'Cinzel', serif" }}>Your Steps</h3>
                  {customSteps.map((s, i) => (
                    <input key={i} value={s} onChange={(e) => { const n = [...customSteps]; n[i] = e.target.value; setCustomSteps(n); }}
                      placeholder={`Step ${i + 1}…`}
                      className="w-full bg-transparent border border-purple-500/20 rounded-lg px-4 py-2 text-sm text-purple-100 placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50 mb-2" />
                  ))}
                  <button onClick={() => setCustomSteps((s) => [...s, ""])} className="text-xs text-purple-400/50 hover:text-purple-300 cursor-pointer transition-colors">+ Add step</button>
                </div>
              )}

              {/* Elements */}
              <div className="cosmic-card rounded-xl p-5">
                <h3 className="font-cinzel text-xs tracking-widest uppercase text-purple-300/50 mb-3" style={{ fontFamily: "'Cinzel', serif" }}>Sacred Elements (optional)</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ELEMENTS.map((el) => (
                    <button key={el.id} onClick={() => toggleElement(el.id)}
                      className={`py-2 px-2 rounded-lg text-center text-xs cursor-pointer transition-all ${elements.includes(el.id) ? "ring-1 ring-purple-400 bg-purple-700/30 text-purple-200" : "cosmic-card text-purple-400/60 hover:text-purple-300"}`}>
                      <div className="text-lg">{el.emoji}</div><div>{el.name}</div>
                    </button>
                  ))}
                </div>
                {elements.length > 0 && (
                  <div className="mt-3 text-xs text-purple-300/40" style={{ fontFamily: "'Crimson Pro', serif" }}>
                    {elements.map((id) => ELEMENTS.find((e) => e.id === id)?.desc).join(" · ")}
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={startRitual}
                  disabled={activeSteps.length === 0}
                  className="flex-1 py-4 rounded-xl font-cinzel text-sm tracking-widest uppercase cursor-pointer disabled:opacity-40"
                  style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}>
                  ✦ Begin the Ritual
                </motion.button>
                {saved.length > 0 && (
                  <button onClick={() => setPhase("saved")} className="px-4 py-4 rounded-xl text-xs text-purple-400/50 hover:text-purple-300 cosmic-card cursor-pointer transition-colors">
                    📖 History
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {phase === "active" && (
            <motion.div key="active" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
              <div className="mb-6">
                <div className="text-xs tracking-widest uppercase text-purple-300/40 mb-2" style={{ fontFamily: "'Cinzel', serif" }}>
                  Step {activeStep + 1} of {activeSteps.length}
                </div>
                <div className="flex justify-center gap-2 mb-8">
                  {activeSteps.map((_, i) => (
                    <div key={i} className={`h-1 rounded-full transition-all duration-500 ${i < activeStep ? "bg-purple-500" : i === activeStep ? "bg-purple-300" : "bg-purple-900"}`}
                      style={{ width: i === activeStep ? 32 : 8 }} />
                  ))}
                </div>
              </div>

              <div className="cosmic-card rounded-2xl p-8 mb-8 min-h-[160px] flex items-center justify-center">
                <motion.p key={activeStep} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="text-xl text-purple-100 leading-relaxed" style={{ fontFamily: "'Crimson Pro', serif" }}>
                  {activeSteps[activeStep]}
                </motion.p>
              </div>

              <div className="text-purple-300/40 text-sm mb-6">{fmtTime(elapsed)}</div>

              {elements.length > 0 && (
                <div className="flex justify-center gap-3 mb-6 text-2xl">
                  {elements.map((id) => <span key={id}>{ELEMENTS.find((e) => e.id === id)?.emoji}</span>)}
                </div>
              )}

              <div className="flex gap-4 justify-center">
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={nextStep}
                  className="px-10 py-4 rounded-full font-cinzel text-sm tracking-widest uppercase cursor-pointer"
                  style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}>
                  {activeStep < activeSteps.length - 1 ? "Next Step →" : "Complete Ritual ✦"}
                </motion.button>
              </div>
            </motion.div>
          )}

          {phase === "saved" && (
            <motion.div key="saved" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {phase === "saved" && saved.length > 0 && saved[0] && elapsed === 0 ? null : (
                <div className="text-center cosmic-card rounded-2xl p-8 mb-6">
                  <div className="text-4xl mb-3">✦</div>
                  <h2 className="font-cinzel text-xl text-purple-200 mb-2" style={{ fontFamily: "'Cinzel', serif" }}>Ritual Complete</h2>
                  <p className="text-purple-300/60" style={{ fontFamily: "'Crimson Pro', serif" }}>The work has been done. The universe has witnessed.</p>
                </div>
              )}

              <h3 className="font-cinzel text-xs tracking-widest uppercase text-purple-300/40 mb-4" style={{ fontFamily: "'Cinzel', serif" }}>Ritual History</h3>
              <div className="space-y-3">
                {saved.map((r, i) => (
                  <div key={i} className="cosmic-card rounded-xl p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-sm font-cinzel text-purple-200 mb-1" style={{ fontFamily: "'Cinzel', serif" }}>{r.name}</div>
                        <div className="text-xs text-purple-300/50" style={{ fontFamily: "'Crimson Pro', serif" }}>{r.intention}</div>
                      </div>
                      <div className="text-xs text-purple-400/30 text-right">
                        <div>{new Date(r.savedAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <motion.button whileHover={{ scale: 1.02 }} onClick={() => { setPhase("build"); setElapsed(0); }}
                className="w-full mt-6 py-3 rounded-xl font-cinzel text-sm tracking-widest uppercase cursor-pointer text-purple-400/60 hover:text-purple-300 transition-colors"
                style={{ fontFamily: "'Cinzel', serif" }}>
                ← Build Another Ritual
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
