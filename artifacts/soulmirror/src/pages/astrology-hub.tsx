import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import BirthChartVisual from "@/components/BirthChartVisual";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface MoonData {
  phase: { name: string; emoji: string };
  illumination: number;
  moonSign: string;
  moonLongitude: number;
}

interface ChartData {
  chart: {
    planets: Array<{ name: string; symbol: string; sign: string; signDegree: number; longitude: number; retrograde: boolean; house: number; }>;
    moonPhase: { name: string; emoji: string; illumination: number };
    aspects: Array<{ planet1: string; planet2: string; aspect: string; nature: "harmonious" | "challenging" | "neutral" | "adjustment"; symbol: string; angle: number; orb: number; }>;
    ascendant: { sign: string; degree: number; longitude: number; } | null;
    midheaven: { sign: string; degree: number; longitude: number; } | null;
    houses: Array<{ house: number; sign: string; degree: number; longitude: number; }>;
    generatedAt: string;
  };
  transits: {
    activeTransits: Array<{ transitPlanet: string; natalPlanet: string; aspect: string; nature: "harmonious" | "challenging" | "neutral" | "adjustment"; symbol: string; orb: number }>;
  };
}

const PLANET_GLYPHS: Record<string, string> = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂",
  Jupiter: "♃", Saturn: "♄", Uranus: "♅", Neptune: "♆", Pluto: "♇",
};

const PLANET_COLORS: Record<string, string> = {
  Sun: "#fbbf24", Moon: "#e2e8f0", Mercury: "#86efac", Venus: "#f9a8d4",
  Mars: "#f87171", Jupiter: "#fb923c", Saturn: "#d4af37", Uranus: "#67e8f9",
  Neptune: "#a78bfa", Pluto: "#f43f5e",
};

const NATURE_COLOR: Record<string, string> = {
  harmonious: "#86efac", challenging: "#f87171", neutral: "#93c5fd", adjustment: "#fbbf24",
};

const NEXT_EVENTS = [
  { name: "Full Moon", days: 7, emoji: "🌕", color: "#fde68a" },
  { name: "Venus enters Virgo", days: 12, emoji: "♀", color: "#f9a8d4" },
  { name: "Mars Trine Saturn", days: 19, emoji: "♂", color: "#fb923c" },
  { name: "New Moon", days: 22, emoji: "🌑", color: "#93c5fd" },
];

function stagger(i: number) {
  return { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.05 * i + 0.2, duration: 0.6, ease: "easeOut" as const } };
}

export default function AstrologyHubPage() {
  const [, setLocation] = useLocation();
  const [moon, setMoon] = useState<MoonData | null>(null);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [loadingMoon, setLoadingMoon] = useState(true);
  const [loadingChart, setLoadingChart] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "chart" | "transits">("overview");
  const [hasBirthData, setHasBirthData] = useState(false);

  useEffect(() => {
    fetch(`${BASE}/api/astrology/moon`)
      .then(r => r.json())
      .then(data => { setMoon(data); setLoadingMoon(false); })
      .catch(() => setLoadingMoon(false));

    const stored = localStorage.getItem("soulmirror_profile");
    if (stored) {
      try {
        const p = JSON.parse(stored);
        if (p.birthDate) {
          setHasBirthData(true);
          setLoadingChart(true);
          fetch(`${BASE}/api/astrology/chart`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ birthDate: p.birthDate, birthTime: p.birthTime, birthLat: p.birthLat, birthLng: p.birthLng }),
          })
            .then(r => r.json())
            .then(data => { setChartData(data); setLoadingChart(false); })
            .catch(() => setLoadingChart(false));
        }
      } catch {}
    }
  }, []);

  return (
    <div className="relative min-h-screen px-4 py-6 overflow-y-auto page-enter">
      <div className="max-w-5xl mx-auto">
        <motion.div {...stagger(0)} className="flex items-center gap-3 mb-8">
          <button
            onClick={() => setLocation("/")}
            className="text-xs tracking-widest uppercase text-purple-400/50 hover:text-purple-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            ← Sanctuary
          </button>
          <span className="text-purple-600/30">·</span>
          <span className="text-xs tracking-widest uppercase text-purple-400/30" style={{ fontFamily: "'Cinzel', serif" }}>Astrology Engine</span>
        </motion.div>

        <motion.div {...stagger(1)} className="text-center mb-10">
          <motion.div
            className="text-6xl mb-4"
            animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          >✦</motion.div>
          <h1 className="text-4xl md:text-5xl font-cinzel mb-3" style={{ color: "#c4b5fd", fontFamily: "'Cinzel Decorative', serif", textShadow: "0 0 40px rgba(196,181,253,0.5)" }}>
            Astrology Engine
          </h1>
          <p className="text-lg text-purple-200/55 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
            Real planetary mathematics meeting ancient wisdom
          </p>
        </motion.div>

        {/* Moon Phase Hero */}
        <motion.div {...stagger(2)} className="mb-8">
          <div className="cosmic-card rounded-2xl p-6 relative overflow-hidden" style={{ borderColor: "rgba(196,181,253,0.2)" }}>
            <motion.div
              className="absolute inset-0 opacity-30"
              animate={{ background: ["radial-gradient(ellipse at 20% 50%, rgba(80,20,160,0.3), transparent 70%)", "radial-gradient(ellipse at 80% 50%, rgba(80,20,160,0.3), transparent 70%)", "radial-gradient(ellipse at 20% 50%, rgba(80,20,160,0.3), transparent 70%)"] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="relative flex flex-col md:flex-row items-center gap-6">
              <div className="text-center md:text-left flex-shrink-0">
                <motion.div
                  className="text-7xl mb-2"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                >
                  {loadingMoon ? "🌙" : moon?.phase.emoji ?? "🌙"}
                </motion.div>
                <div className="text-xs tracking-widest uppercase text-purple-400/50 mb-1" style={{ fontFamily: "'Cinzel', serif" }}>Current Phase</div>
                <div className="text-xl font-cinzel text-purple-100" style={{ fontFamily: "'Cinzel', serif" }}>
                  {loadingMoon ? "Loading..." : moon?.phase.name}
                </div>
              </div>
              <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-4">
                {moon && (
                  <>
                    <div className="cosmic-card rounded-xl p-4 text-center">
                      <div className="text-2xl font-cinzel mb-1" style={{ color: "#fde68a" }}>{moon.illumination}%</div>
                      <div className="text-xs text-purple-400/50 tracking-wide uppercase" style={{ fontFamily: "'Cinzel', serif" }}>Illumination</div>
                    </div>
                    <div className="cosmic-card rounded-xl p-4 text-center">
                      <div className="text-lg font-cinzel mb-1" style={{ color: "#c4b5fd" }}>{moon.moonSign}</div>
                      <div className="text-xs text-purple-400/50 tracking-wide uppercase" style={{ fontFamily: "'Cinzel', serif" }}>Moon Sign</div>
                    </div>
                    <div className="cosmic-card rounded-xl p-4 text-center col-span-2 md:col-span-1">
                      <div className="text-lg font-cinzel mb-1" style={{ color: "#93c5fd" }}>{moon.moonLongitude}°</div>
                      <div className="text-xs text-purple-400/50 tracking-wide uppercase" style={{ fontFamily: "'Cinzel', serif" }}>Longitude</div>
                    </div>
                  </>
                )}
                {loadingMoon && [0,1,2].map(i => (
                  <div key={i} className="cosmic-card rounded-xl p-4 animate-pulse" style={{ height: 72 }} />
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <motion.div {...stagger(3)} className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { icon: "✦", label: "Celestial Weaver", desc: "AI astrologer chat", color: "#c4b5fd", action: () => setLocation("/chat/astrologer"), badge: "AI" },
            { icon: "⊕", label: "Your Birth Chart", desc: "Natal positions & aspects", color: "#93c5fd", action: () => setActiveTab("chart"), badge: hasBirthData ? "Ready" : "Set up profile" },
            { icon: "🜊", label: "Transits", desc: "Current sky to natal", color: "#fde68a", action: () => setActiveTab("transits"), badge: hasBirthData ? "Live" : "Needs birth data" },
            { icon: "📅", label: "Cosmic Calendar", desc: "Celestial events", color: "#86efac", action: () => setLocation("/cosmic-calendar"), badge: "Events" },
          ].map((item, i) => (
            <motion.button
              key={item.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.08, duration: 0.5 }}
              whileHover={{ scale: 1.04, y: -3 }}
              whileTap={{ scale: 0.97 }}
              onClick={item.action}
              className="cosmic-card rounded-xl p-4 text-left cursor-pointer group"
            >
              <div className="text-2xl mb-2" style={{ color: item.color, filter: `drop-shadow(0 0 8px ${item.color}60)` }}>{item.icon}</div>
              <div className="text-sm font-cinzel text-purple-100 group-hover:text-white mb-1 transition-colors" style={{ fontFamily: "'Cinzel', serif", fontSize: "0.8rem" }}>{item.label}</div>
              <div className="text-xs text-purple-400/45 mb-2" style={{ fontFamily: "'Crimson Pro', serif" }}>{item.desc}</div>
              <div className="text-xs px-2 py-0.5 rounded-full inline-block" style={{ background: `${item.color}15`, color: item.color, border: `1px solid ${item.color}25` }}>{item.badge}</div>
            </motion.button>
          ))}
        </motion.div>

        {/* Tabs */}
        <motion.div {...stagger(4)}>
          <div className="flex gap-1 mb-6 cosmic-card rounded-xl p-1 w-fit mx-auto">
            {(["overview", "chart", "transits"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="px-4 py-2 rounded-lg text-xs tracking-widest uppercase transition-all duration-200 cursor-pointer"
                style={{
                  fontFamily: "'Cinzel', serif",
                  background: activeTab === tab ? "rgba(196,181,253,0.15)" : "transparent",
                  color: activeTab === tab ? "#c4b5fd" : "rgba(196,181,253,0.4)",
                  borderBottom: activeTab === tab ? "1px solid rgba(196,181,253,0.3)" : "1px solid transparent",
                }}
              >
                {tab === "overview" ? "Overview" : tab === "chart" ? "Birth Chart" : "Transits"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                {/* Upcoming events */}
                <div className="mb-6">
                  <div className="text-xs tracking-widest uppercase text-purple-400/40 mb-4 flex items-center gap-2" style={{ fontFamily: "'Cinzel', serif" }}>
                    <span className="h-px flex-1 bg-purple-800/30" />
                    Upcoming Celestial Events
                    <span className="h-px flex-1 bg-purple-800/30" />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {NEXT_EVENTS.map((ev, i) => (
                      <motion.div
                        key={ev.name}
                        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="cosmic-card rounded-xl p-4 text-center"
                      >
                        <div className="text-2xl mb-1">{ev.emoji}</div>
                        <div className="text-xs font-cinzel mb-1" style={{ color: ev.color, fontFamily: "'Cinzel', serif" }}>{ev.name}</div>
                        <div className="text-xs text-purple-400/45">in {ev.days} days</div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {!hasBirthData && (
                  <div className="cosmic-card rounded-xl p-6 text-center" style={{ borderColor: "rgba(196,181,253,0.15)" }}>
                    <div className="text-3xl mb-3">🪐</div>
                    <h3 className="text-sm font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel', serif" }}>Complete Your Cosmic Profile</h3>
                    <p className="text-xs text-purple-400/50 mb-4 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
                      Add your birth date, time, and location to unlock your natal chart, transits, and personalized Celestial Weaver readings.
                    </p>
                    <button
                      onClick={() => setLocation("/profile")}
                      className="px-4 py-2 rounded-lg text-xs tracking-widest uppercase cursor-pointer transition-all hover:opacity-80"
                      style={{ background: "rgba(196,181,253,0.12)", color: "#c4b5fd", border: "1px solid rgba(196,181,253,0.2)", fontFamily: "'Cinzel', serif" }}
                    >
                      Set Up Profile →
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "chart" && (
              <motion.div key="chart" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                {!hasBirthData ? (
                  <div className="cosmic-card rounded-xl p-8 text-center">
                    <div className="text-4xl mb-4">⊕</div>
                    <p className="text-purple-300/60 italic mb-4" style={{ fontFamily: "'Crimson Pro', serif" }}>Birth date required for natal chart</p>
                    <button onClick={() => setLocation("/profile")} className="px-4 py-2 rounded-lg text-xs cursor-pointer transition-all hover:opacity-80 tracking-widest uppercase" style={{ background: "rgba(196,181,253,0.12)", color: "#c4b5fd", border: "1px solid rgba(196,181,253,0.2)", fontFamily: "'Cinzel', serif" }}>
                      Add Birth Data →
                    </button>
                  </div>
                ) : loadingChart ? (
                  <div className="flex flex-col items-center justify-center py-16 gap-4">
                    <motion.div className="text-4xl" animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}>✦</motion.div>
                    <p className="text-xs text-purple-400/40 tracking-widest uppercase" style={{ fontFamily: "'Cinzel', serif" }}>Calculating positions...</p>
                  </div>
                ) : chartData ? (
                  <div>
                    <BirthChartVisual chart={chartData.chart} />
                    <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                      {chartData.chart.planets.slice(0, 10).map(p => (
                        <div key={p.name} className="cosmic-card rounded-xl p-3 text-center">
                          <div className="text-lg mb-1" style={{ color: PLANET_COLORS[p.name] ?? "#c4b5fd" }}>{PLANET_GLYPHS[p.name] ?? p.name[0]}</div>
                          <div className="text-xs font-cinzel text-purple-200 mb-0.5" style={{ fontFamily: "'Cinzel', serif", fontSize: "0.7rem" }}>{p.name}</div>
                          <div className="text-xs text-purple-400/55">{p.sign} {Math.round(p.signDegree)}°</div>
                          {p.retrograde && <div className="text-xs mt-0.5" style={{ color: "#f87171" }}>℞</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="cosmic-card rounded-xl p-8 text-center">
                    <p className="text-purple-400/50 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>Could not load chart data. Check if the API server is running.</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "transits" && (
              <motion.div key="transits" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                {!hasBirthData ? (
                  <div className="cosmic-card rounded-xl p-8 text-center">
                    <div className="text-4xl mb-4">🜊</div>
                    <p className="text-purple-300/60 italic mb-4" style={{ fontFamily: "'Crimson Pro', serif" }}>Birth data required to calculate transits to your natal chart</p>
                    <button onClick={() => setLocation("/profile")} className="px-4 py-2 rounded-lg text-xs cursor-pointer transition-all hover:opacity-80 tracking-widest uppercase" style={{ background: "rgba(196,181,253,0.12)", color: "#c4b5fd", border: "1px solid rgba(196,181,253,0.2)", fontFamily: "'Cinzel', serif" }}>
                      Add Birth Data →
                    </button>
                  </div>
                ) : loadingChart ? (
                  <div className="flex flex-col items-center justify-center py-16 gap-4">
                    <motion.div className="text-4xl" animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}>✦</motion.div>
                    <p className="text-xs text-purple-400/40 tracking-widest uppercase" style={{ fontFamily: "'Cinzel', serif" }}>Computing transits...</p>
                  </div>
                ) : chartData?.transits?.activeTransits?.length ? (
                  <div className="space-y-2">
                    <div className="text-xs text-purple-400/40 mb-4 tracking-wide uppercase text-center" style={{ fontFamily: "'Cinzel', serif" }}>
                      {chartData.transits.activeTransits.length} Active Transits
                    </div>
                    {chartData.transits.activeTransits.map((tr, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="cosmic-card rounded-xl p-4 flex items-center gap-4"
                      >
                        <div className="text-xl flex-shrink-0" style={{ color: PLANET_COLORS[tr.transitPlanet] ?? "#c4b5fd" }}>
                          {PLANET_GLYPHS[tr.transitPlanet] ?? tr.transitPlanet}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-cinzel text-purple-100" style={{ fontFamily: "'Cinzel', serif", fontSize: "0.8rem" }}>
                            {tr.transitPlanet} {tr.symbol} {tr.natalPlanet}
                          </div>
                          <div className="text-xs text-purple-400/50">{tr.aspect} · {tr.orb.toFixed(1)}° orb</div>
                        </div>
                        <div className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${NATURE_COLOR[tr.nature] ?? "#c4b5fd"}15`, color: NATURE_COLOR[tr.nature] ?? "#c4b5fd", border: `1px solid ${NATURE_COLOR[tr.nature] ?? "#c4b5fd"}25` }}>
                          {tr.nature}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="cosmic-card rounded-xl p-8 text-center">
                    <p className="text-purple-400/50 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>No strong transits active right now. The cosmos is resting.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="h-12" />
      </div>
    </div>
  );
}
