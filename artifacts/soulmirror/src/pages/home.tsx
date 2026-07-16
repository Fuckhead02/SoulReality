import { useState, useEffect, useRef } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { GUIDES, getMoonPhase } from "@/lib/guides";
import { useAmbientMusic } from "@/lib/musicPlayer";
import { MAIN_MENU_CATEGORY } from "@/lib/musicLibrary";
import MiniPlayerControls from "@/components/music/MiniPlayerControls";
import MiscFeaturesBar from "@/components/MiscFeaturesBar";
import { useLanguage } from "@/lib/i18n";

const ASTRO_FEATURES = [
  { path: "/chat/astrologer", icon: "✦", name: "Celestial Weaver", desc: "AI astrologer powered by real planetary data", color: "#c4b5fd", badge: "AI Chat" },
  { path: "/astrology", icon: "⊕", name: "Birth Chart", desc: "Your natal chart & live transits", color: "#93c5fd", badge: "Interactive" },
  { path: "/astrology", icon: "🌕", name: "Moon Phase", desc: "Live lunar state & upcoming events", color: "#fde68a", badge: "Live" },
  { path: "/cosmic-calendar", icon: "📅", name: "Cosmic Calendar", desc: "Track celestial timing & events", color: "#86efac", badge: "Calendar" },
];

const INNER_WORK = [
  { path: "/shadow-bestiary", emoji: "🐉", name: "Shadow Bestiary", desc: "Summon shadow aspects as mythical creatures through Jungian alchemy", color: "#f43f5e" },
  { path: "/inner-child", emoji: "🌿", name: "Inner Child Sanctuary", desc: "Meet and nurture your younger selves in sacred, healing dialogue", color: "#86efac" },
  { path: "/grief-garden", emoji: "🌹", name: "Grief Garden", desc: "Tend your losses like living plants — water them with presence", color: "#f9a8d4" },
  { path: "/relationship-mirror", emoji: "🪞", name: "Relationship Mirror", desc: "Synastry & attachment-style insight into any relationship", color: "#f0abfc" },
  { path: "/gratitude-alchemy", emoji: "✨", name: "Gratitude Alchemy", desc: "Transmute daily moments and difficulties into deeper gratitude", color: "#fde047" },
];

const DIVINATION = [
  { path: "/oracle", emoji: "🃏", name: "Oracle Deck", desc: "Draw sacred cards woven with AI interpretation", color: "#a78bfa" },
  { path: "/synchronicity", emoji: "🌙", name: "Synchronicity Tracker", desc: "Log and discover patterns in meaningful coincidences", color: "#818cf8" },
  { path: "/ritual-builder", emoji: "🔮", name: "Ritual Builder", desc: "Construct personalized sacred ceremonies for any intention", color: "#c4b5fd" },
  { path: "/breath", emoji: "🌬️", name: "Breath Temple", desc: "Guided breathwork with animated visual rituals", color: "#38bdf8" },
  { path: "/dream-analyzer", emoji: "🌌", name: "Dream Analyzer", desc: "Jungian AI interpretation of your dreams and their symbols", color: "#a5b4fc" },
  { path: "/archetype-quiz", emoji: "🎭", name: "Archetype Quiz", desc: "Discover your top Jungian archetypes through a 20-question quiz", color: "#fdba74" },
  { path: "/soul-contract", emoji: "📜", name: "Soul Contract", desc: "A poetic synthesis of the lesson, gift & mission your soul carries", color: "#fbcfe8" },
];

const WISDOM = [
  { path: "/wisdom-library", emoji: "📚", name: "Wisdom Library", desc: "Curated passages from Stoic, Sufi, Jungian & mystical traditions", color: "#34d399" },
  { path: "/journal", emoji: "📖", name: "Soul Journal", desc: "Your sacred record — reflections, sessions & cosmic insights", color: "#fbbf24" },
  { path: "/mantra-generator", emoji: "🕉️", name: "Mantra Generator", desc: "AI-crafted mantras for whatever you're carrying, spoken aloud", color: "#fca5a5" },
  { path: "/numeroscope", emoji: "🔢", name: "Numeroscope", desc: "Your Life Path, Destiny, Soul Urge & Personal Year, synthesized", color: "#67e8f9" },
  { path: "/sound-bath", emoji: "🎐", name: "Sound Bath", desc: "Healing frequency tones with layered nature soundscapes", color: "#c4b5fd" },
];

function SectionReveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeader({ label, color = "rgba(196,181,253,0.35)" }: { label: string; color?: string }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <span className="h-px flex-1" style={{ background: `linear-gradient(to right, transparent, ${color})` }} />
      <span className="text-xs tracking-widest uppercase" style={{ color, fontFamily: "'Cinzel', serif", whiteSpace: "nowrap" }}>
        {label}
      </span>
      <span className="h-px flex-1" style={{ background: `linear-gradient(to left, transparent, ${color})` }} />
    </div>
  );
}

function PortalCard({ guide, delay, onClick }: { guide: typeof GUIDES[0]; delay: number; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.button
      initial={{ opacity: 0, y: 24, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.08 * delay + 0.3, duration: 0.65, ease: "easeOut" }}
      whileHover={{ scale: 1.03, y: -5 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="cosmic-card rounded-2xl p-5 text-left cursor-pointer group relative"
    >
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{ background: `radial-gradient(ellipse at 30% 30%, ${guide.glowColor}, transparent 70%)` }}
          />
        )}
      </AnimatePresence>

      <div className="relative flex items-start gap-4 mb-3">
        <div className="relative flex-shrink-0" style={{ width: 50, height: 50 }}>
          <motion.div className="absolute inset-0 rounded-full" style={{ border: `1px dashed ${guide.color}40` }}
            animate={{ rotate: 360 }} transition={{ duration: 14, repeat: Infinity, ease: "linear" }} />
          <motion.div className="absolute inset-1.5 rounded-full" style={{ border: `1px solid ${guide.color}25` }}
            animate={{ rotate: -360 }} transition={{ duration: 9, repeat: Infinity, ease: "linear" }} />
          {hovered && [0,1,2,3].map(i => (
            <motion.div key={i} className="orbit-particle" style={{
              background: guide.color,
              ["--orbit-r" as string]: "21px",
              ["--orbit-speed" as string]: `${5 + i * 1.5}s`,
              animationDelay: `${-i * 0.65}s`,
            }} />
          ))}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl transition-transform duration-300" style={{
              color: guide.color,
              filter: hovered ? `drop-shadow(0 0 10px ${guide.glowColor})` : `drop-shadow(0 0 4px ${guide.glowColor})`,
              transform: hovered ? "scale(1.2)" : "scale(1)",
            }}>{guide.symbol}</span>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs tracking-widest uppercase mb-1" style={{ color: guide.color, opacity: 0.6, fontFamily: "'Cinzel', serif" }}>
            {guide.archetype}
          </div>
          <h3 className="font-semibold text-base text-purple-100 group-hover:text-white transition-colors leading-tight" style={{ fontFamily: "'Cinzel', serif" }}>
            {guide.title}
          </h3>
        </div>
      </div>

      <p className="text-sm text-purple-200/50 leading-relaxed mb-3 relative" style={{ fontFamily: "'Crimson Pro', serif", fontSize: "0.94rem" }}>
        {guide.description}
      </p>

      <div className="flex items-center justify-between relative">
        <div className="flex items-center gap-1.5 text-xs" style={{ color: guide.color, opacity: 0.5 }}>
          <span>✦</span><span>{guide.gift}</span>
        </div>
        <motion.span
          animate={{ opacity: hovered ? 1 : 0, x: hovered ? 0 : -6 }}
          className="text-xs tracking-widest uppercase"
          style={{ color: guide.color, fontFamily: "'Cinzel', serif", fontSize: "0.58rem" }}
        >Enter →</motion.span>
      </div>
    </motion.button>
  );
}

function ChamberCard({ item, delay, onClick }: {
  item: { emoji: string; name: string; desc: string; color: string };
  delay: number;
  onClick: () => void;
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ scale: 1.025, y: -3 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="cosmic-card rounded-xl p-4 text-left cursor-pointer group transition-all duration-300 w-full"
    >
      <div className="flex items-start gap-3">
        <span className="text-xl flex-shrink-0 transition-all duration-300 group-hover:scale-110"
          style={{ filter: `drop-shadow(0 0 6px ${item.color}50)` }}>
          {item.emoji}
        </span>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-cinzel text-purple-100 group-hover:text-white transition-colors mb-1"
            style={{ fontFamily: "'Cinzel', serif" }}>{item.name}</div>
          <p className="text-xs text-purple-300/40 leading-relaxed" style={{ fontFamily: "'Crimson Pro', serif" }}>
            {item.desc}
          </p>
        </div>
        <motion.span
          className="text-xs flex-shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: item.color }}
        >→</motion.span>
      </div>
    </motion.button>
  );
}

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [moonPhase] = useState(() => getMoonPhase());
  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
  );
  const [scrolled, setScrolled] = useState(false);
  const { t } = useLanguage();
  useAmbientMusic(MAIN_MENU_CATEGORY);

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative min-h-screen overflow-y-auto page-enter">
      {/* Sticky Top Nav */}
      <motion.nav
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-3 transition-all duration-300"
        style={{
          background: scrolled ? "rgba(6,6,22,0.88)" : "rgba(6,6,22,0.4)",
          backdropFilter: "blur(24px)",
          borderBottom: scrolled ? "1px solid rgba(196,181,253,0.08)" : "1px solid transparent",
        }}
      >
        <motion.span
          className="text-base tracking-widest uppercase cursor-pointer"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          style={{ color: "#c4b5fd", fontFamily: "'Cinzel Decorative', serif", opacity: 0.85 }}
          whileHover={{ opacity: 1 }}
        >
          SoulRealm
        </motion.span>

        <div className="flex items-center gap-5">
          {[
            { label: t("nav.astrology"), path: "/astrology", icon: "✦", special: true },
            { label: t("nav.journal"), path: "/journal", icon: "📖", special: false },
            { label: t("nav.profile"), path: "/profile", icon: "○", special: false },
          ].map(link => (
            <motion.button
              key={link.path}
              onClick={() => setLocation(link.path)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              className="text-xs tracking-widest uppercase cursor-pointer transition-colors flex items-center gap-1.5"
              style={{
                fontFamily: "'Cinzel', serif",
                color: link.special ? "#c4b5fd" : "rgba(196,181,253,0.4)",
              }}
            >
              <span style={{ fontSize: link.special ? "0.85rem" : "0.75rem" }}>{link.icon}</span>
              <span className="hidden sm:inline">{link.label}</span>
            </motion.button>
          ))}
          <MiniPlayerControls />
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="flex flex-col items-center px-4 pt-24 pb-12">
        <div className="w-full max-w-5xl">
          <MiscFeaturesBar />

          {/* ── HERO ─────────────────────────────────────── */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="flex items-center justify-center gap-3 text-xs text-purple-400/35 tracking-widest uppercase mb-5"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              <span>{moonPhase}</span>
              <span className="text-purple-700/40">·</span>
              <span>{currentTime}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
              className="text-5xl md:text-7xl font-cinzel mb-4"
              style={{ color: "#c4b5fd", fontFamily: "'Cinzel Decorative', serif" }}
            >
              <motion.span
                animate={{ textShadow: [
                  "0 0 30px rgba(196,181,253,0.55)",
                  "0 0 70px rgba(196,181,253,0.85)",
                  "0 0 30px rgba(196,181,253,0.55)"
                ]}}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              >
                SoulRealm
              </motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="text-xl md:text-2xl text-purple-200/55 italic font-light mb-5"
              style={{ fontFamily: "'Crimson Pro', serif" }}
            >
              Ancient wisdom for modern souls
            </motion.p>

            {/* Animated pulse divider */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="flex items-center justify-center gap-3"
            >
              <motion.span className="inline-block h-px w-16 bg-gradient-to-r from-transparent to-purple-600/30" />
              <motion.span
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="text-xs tracking-widest uppercase text-purple-400/35"
                style={{ fontFamily: "'Cinzel', serif" }}
              >
                Choose your guide · Begin your journey
              </motion.span>
              <motion.span className="inline-block h-px w-16 bg-gradient-to-l from-transparent to-purple-600/30" />
            </motion.div>
          </div>

          {/* ── YOUR GUIDES ──────────────────────────────── */}
          <SectionReveal>
            <SectionHeader label="✦ Your Guides ✦" color="rgba(196,181,253,0.30)" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
              {GUIDES.map((guide, i) => (
                <PortalCard key={guide.id} guide={guide} delay={i} onClick={() => setLocation(`/chat/${guide.id}`)} />
              ))}
            </div>

            {/* Grand Council */}
            <motion.button
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              onClick={() => setLocation("/chat/council")}
              className="w-full cosmic-card rounded-2xl p-5 text-center relative overflow-hidden group cursor-pointer"
              style={{ borderColor: "rgba(165,243,252,0.15)" }}
            >
              <motion.div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                style={{ background: "linear-gradient(135deg, rgba(100,30,200,0.12), rgba(200,30,150,0.08), rgba(30,70,200,0.08))" }}
              />
              <motion.div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                animate={{ boxShadow: ["0 0 0 0 rgba(165,243,252,0.12)", "0 0 0 14px rgba(165,243,252,0)", "0 0 0 0 rgba(165,243,252,0)"] }}
                transition={{ duration: 3.5, repeat: Infinity }}
              />
              <div className="relative flex items-center justify-center gap-4">
                <motion.div className="text-3xl" animate={{ y: [0, -5, 0] }} transition={{ duration: 4, repeat: Infinity }}>🌌</motion.div>
                <div>
                  <h3 className="font-cinzel text-lg font-semibold text-cyan-200 mb-1" style={{ fontFamily: "'Cinzel', serif" }}>The Grand Council</h3>
                  <p className="text-sm text-purple-200/50 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
                    All six guides speak as one — woven wisdom from every archetype
                  </p>
                </div>
              </div>
            </motion.button>
          </SectionReveal>

          {/* ── ASTROLOGY ENGINE ─────────────────────────── */}
          <SectionReveal delay={0.05}>
            <div className="mt-12 mb-3">
              <div className="flex items-center gap-3 mb-6">
                <span className="h-px flex-1" style={{ background: "linear-gradient(to right, transparent, rgba(147,197,253,0.3))" }} />
                <span className="text-xs tracking-widest uppercase" style={{ color: "rgba(147,197,253,0.45)", fontFamily: "'Cinzel', serif", whiteSpace: "nowrap" }}>
                  ⭐ Astrology Engine ⭐
                </span>
                <span className="h-px flex-1" style={{ background: "linear-gradient(to left, transparent, rgba(147,197,253,0.3))" }} />
              </div>

              <motion.div
                whileHover={{ scale: 1.005 }}
                className="rounded-2xl p-6 relative overflow-hidden cursor-pointer group mb-4"
                onClick={() => setLocation("/astrology")}
                style={{
                  background: "rgba(8,10,30,0.7)",
                  border: "1px solid rgba(147,197,253,0.15)",
                  backdropFilter: "blur(20px)",
                }}
              >
                {/* Animated gradient border */}
                <motion.div
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                  animate={{ opacity: [0, 0.6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(147,197,253,0.08), transparent 60%)" }}
                />
                {/* Nebula shimmer */}
                <motion.div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                  style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(100,150,255,0.07), transparent 70%)" }}
                />

                <div className="relative flex flex-col md:flex-row items-center gap-5">
                  <div className="text-center md:text-left flex-shrink-0">
                    <motion.div
                      className="text-5xl mb-2"
                      animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.06, 1] }}
                      transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
                      style={{ filter: "drop-shadow(0 0 20px rgba(196,181,253,0.5))" }}
                    >✦</motion.div>
                    <div className="text-xs tracking-widest uppercase mb-1" style={{ color: "rgba(147,197,253,0.5)", fontFamily: "'Cinzel', serif" }}>Featured</div>
                    <h2 className="text-xl font-cinzel text-blue-100" style={{ fontFamily: "'Cinzel', serif" }}>Astrology Engine</h2>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-purple-200/55 leading-relaxed mb-4" style={{ fontFamily: "'Crimson Pro', serif" }}>
                      Real planetary mathematics (Meeus algorithms) powering birth charts, natal aspects, live transits, and an AI astrologer that knows your sky.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {["Natal Chart", "Live Transits", "Moon Phases", "AI Guidance"].map(tag => (
                        <span key={tag} className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: "rgba(147,197,253,0.08)", color: "rgba(147,197,253,0.55)", border: "1px solid rgba(147,197,253,0.15)" }}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <motion.div
                    className="hidden md:block text-xs tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                    style={{ color: "rgba(147,197,253,0.6)", fontFamily: "'Cinzel', serif" }}
                  >
                    Open Hub →
                  </motion.div>
                </div>
              </motion.div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {ASTRO_FEATURES.map((f, i) => (
                  <motion.button
                    key={f.name}
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 * i }}
                    whileHover={{ scale: 1.04, y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setLocation(f.path)}
                    className="cosmic-card rounded-xl p-4 text-left cursor-pointer group"
                  >
                    <motion.div
                      className="text-xl mb-2"
                      style={{ color: f.color, filter: `drop-shadow(0 0 8px ${f.color}50)` }}
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 3 + i, repeat: Infinity, ease: "easeInOut" }}
                    >{f.icon}</motion.div>
                    <div className="text-xs font-cinzel text-purple-100 group-hover:text-white mb-1 transition-colors" style={{ fontFamily: "'Cinzel', serif" }}>{f.name}</div>
                    <p className="text-xs text-purple-400/40 leading-relaxed mb-2" style={{ fontFamily: "'Crimson Pro', serif" }}>{f.desc}</p>
                    <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: `${f.color}12`, color: f.color, border: `1px solid ${f.color}22` }}>{f.badge}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </SectionReveal>

          {/* ── INNER WORK ───────────────────────────────── */}
          <SectionReveal delay={0.05}>
            <div className="mt-12">
              <SectionHeader label="⚗ Inner Work ⚗" color="rgba(244,63,94,0.28)" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {INNER_WORK.map((item, i) => (
                  <ChamberCard key={item.path} item={item} delay={0.06 * i} onClick={() => setLocation(item.path)} />
                ))}
              </div>
            </div>
          </SectionReveal>

          {/* ── DIVINATION & PRACTICE ────────────────────── */}
          <SectionReveal delay={0.05}>
            <div className="mt-10">
              <SectionHeader label="✧ Divination & Practice ✧" color="rgba(129,140,248,0.28)" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DIVINATION.map((item, i) => (
                  <ChamberCard key={item.path} item={item} delay={0.06 * i} onClick={() => setLocation(item.path)} />
                ))}
              </div>
            </div>
          </SectionReveal>

          {/* ── WISDOM & REFLECTION ──────────────────────── */}
          <SectionReveal delay={0.05}>
            <div className="mt-10">
              <SectionHeader label="◈ Wisdom & Reflection ◈" color="rgba(52,211,153,0.28)" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {WISDOM.map((item, i) => (
                  <ChamberCard key={item.path} item={item} delay={0.06 * i} onClick={() => setLocation(item.path)} />
                ))}
              </div>
            </div>
          </SectionReveal>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mt-14 text-center"
          >
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="h-px w-16 bg-purple-800/20" />
              <motion.span
                animate={{ opacity: [0.2, 0.45, 0.2] }}
                transition={{ duration: 5, repeat: Infinity }}
                className="text-xs text-purple-500/30 tracking-widest uppercase"
                style={{ fontFamily: "'Cinzel', serif" }}
              >SoulRealm</motion.span>
              <span className="h-px w-16 bg-purple-800/20" />
            </div>
            <p className="text-xs text-purple-600/25 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
              Ancient wisdom for modern souls
            </p>
          </motion.div>

          <div className="h-10" />
        </div>
      </div>
    </div>
  );
}
