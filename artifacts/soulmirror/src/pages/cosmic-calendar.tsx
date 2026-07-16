import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { getMoonPhase } from "@/lib/guides";

function getMoonPhaseForDate(date: Date): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const c = Math.floor(year / 100);
  const y = year % 100;
  const m = month < 3 ? month + 12 : month;
  const yr = month < 3 ? year - 1 : year;
  const jd = Math.floor(365.25 * (yr + 4716)) + Math.floor(30.6001 * (m + 1)) + day - 1524.5;
  const age = ((jd - 2451549.5) % 29.53058867 + 29.53058867) % 29.53058867;
  if (age < 1.85) return "🌑";
  if (age < 5.55) return "🌒";
  if (age < 9.25) return "🌓";
  if (age < 12.95) return "🌔";
  if (age < 16.61) return "🌕";
  if (age < 20.31) return "🌖";
  if (age < 24.01) return "🌗";
  if (age < 27.71) return "🌘";
  return "🌑";
}

function getMoonAgeDays(date: Date): number {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const m = month < 3 ? month + 12 : month;
  const yr = month < 3 ? year - 1 : year;
  const jd = Math.floor(365.25 * (yr + 4716)) + Math.floor(30.6001 * (m + 1)) + day - 1524.5;
  return ((jd - 2451549.5) % 29.53058867 + 29.53058867) % 29.53058867;
}

const MOON_INTENTIONS = [
  { range: [0, 3.7], phase: "New Moon", energy: "Plant seeds, set intentions, begin new projects", color: "#4c1d95", good: ["intentions", "new beginnings", "planting", "vision boards"] },
  { range: [3.7, 7.4], phase: "Waxing Crescent", energy: "Build momentum, take first steps, nurture intentions", color: "#6d28d9", good: ["action steps", "research", "communication", "courage"] },
  { range: [7.4, 11.1], phase: "First Quarter", energy: "Overcome obstacles, make decisions, commit fully", color: "#7c3aed", good: ["decisions", "persistence", "problem-solving", "leadership"] },
  { range: [11.1, 14.8], phase: "Waxing Gibbous", energy: "Refine, analyze, prepare for completion", color: "#8b5cf6", good: ["editing", "refinement", "health", "service"] },
  { range: [14.8, 18.5], phase: "Full Moon", energy: "Celebrate, release, culminate — peak energy", color: "#c4b5fd", good: ["releasing", "gratitude", "celebration", "manifestation", "clarity"] },
  { range: [18.5, 22.2], phase: "Waning Gibbous", energy: "Share wisdom, gratitude, begin releasing", color: "#a78bfa", good: ["teaching", "sharing", "gratitude", "forgiveness"] },
  { range: [22.2, 25.9], phase: "Last Quarter", energy: "Let go, release, forgive, clear the past", color: "#7c3aed", good: ["releasing", "clearing clutter", "forgiveness", "endings"] },
  { range: [25.9, 29.5], phase: "Waning Crescent", energy: "Rest, reflect, surrender, restore", color: "#4c1d95", good: ["rest", "meditation", "dreams", "self-care", "solitude"] },
];

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const PLANETARY_EVENTS: Record<string, string[]> = {
  "2026-7": ["Mercury retrograde begins July 17", "Venus enters Leo July 11", "Mars trine Jupiter July 20"],
  "2026-8": ["Mercury direct Aug 11", "Full moon in Aquarius Aug 3", "Saturn opposition Aug 19"],
  "2026-6": ["Summer solstice June 21", "Neptune retrograde begins June 13", "Jupiter sextile Saturn June 5"],
};

export default function CosmicCalendarPage() {
  const [, setLocation] = useLocation();
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const moonAge = getMoonAgeDays(today);
  const moonInfo = MOON_INTENTIONS.find((m) => moonAge >= m.range[0]! && moonAge < m.range[1]!) ?? MOON_INTENTIONS[0]!;

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const isToday = (d: number) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const planetaryKey = `${year}-${month + 1}`;
  const events = PLANETARY_EVENTS[planetaryKey] ?? ["The stars are quiet this month — a time for inner work."];

  return (
    <div className="min-h-screen px-4 py-8 overflow-y-auto">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">← Return</button>
          <div className="text-4xl mb-2">📅</div>
          <h1 className="text-4xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>Cosmic Calendar</h1>
          <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>The cosmos marks time differently. Read the signs.</p>
        </motion.div>

        {/* Today's energy */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="cosmic-card rounded-2xl p-6 mb-6"
          style={{ background: `radial-gradient(circle at 20% 40%, ${moonInfo.color}20, #0a0520)`, border: `1px solid ${moonInfo.color}30` }}>
          <div className="flex items-center gap-4">
            <div className="text-5xl">{getMoonPhase()}</div>
            <div className="flex-1">
              <div className="text-xs tracking-widest uppercase mb-1" style={{ color: moonInfo.color, fontFamily: "'Cinzel', serif" }}>Today's Lunar Energy</div>
              <div className="font-cinzel text-lg text-purple-100 mb-1" style={{ fontFamily: "'Cinzel', serif" }}>{moonInfo.phase}</div>
              <p className="text-sm text-purple-300/70" style={{ fontFamily: "'Crimson Pro', serif" }}>{moonInfo.energy}</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-purple-500/10">
            <div className="text-xs tracking-widest uppercase text-purple-300/40 mb-2" style={{ fontFamily: "'Cinzel', serif" }}>Best for</div>
            <div className="flex flex-wrap gap-2">
              {moonInfo.good.map((g) => (
                <span key={g} className="text-xs px-2 py-1 rounded-full" style={{ background: moonInfo.color + "20", color: moonInfo.color }}>
                  {g}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Calendar */}
        <div className="cosmic-card rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between mb-5">
            <button onClick={prevMonth} className="text-purple-400/50 hover:text-purple-300 transition-colors cursor-pointer text-xl px-2">‹</button>
            <h2 className="font-cinzel text-purple-200" style={{ fontFamily: "'Cinzel', serif" }}>
              {MONTH_NAMES[month]} {year}
            </h2>
            <button onClick={nextMonth} className="text-purple-400/50 hover:text-purple-300 transition-colors cursor-pointer text-xl px-2">›</button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAY_NAMES.map((d) => (
              <div key={d} className="text-center text-xs text-purple-400/40 py-1" style={{ fontFamily: "'Cinzel', serif" }}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day, i) => {
              if (!day) return <div key={i} />;
              const date = new Date(year, month, day);
              const moonEmoji = getMoonPhaseForDate(date);
              const today_ = isToday(day);
              return (
                <motion.div key={i} whileHover={{ scale: 1.08 }}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center cursor-default transition-all ${today_ ? "ring-1 ring-purple-400" : ""}`}
                  style={{ background: today_ ? "#7c3aed30" : "transparent" }}>
                  <div className="text-xs" style={{ color: today_ ? "#c4b5fd" : "#7c3aed80", fontFamily: "'Cinzel', serif" }}>{day}</div>
                  <div className="text-sm leading-none">{moonEmoji}</div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Planetary events */}
        <div className="cosmic-card rounded-xl p-5 mb-6">
          <h3 className="font-cinzel text-xs tracking-widest uppercase text-purple-300/50 mb-3" style={{ fontFamily: "'Cinzel', serif" }}>✦ Celestial Events</h3>
          <div className="space-y-2">
            {events.map((ev, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <span className="text-purple-400/40 mt-1">◉</span>
                <span className="text-purple-200/70" style={{ fontFamily: "'Crimson Pro', serif" }}>{ev}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Lunar phase guide */}
        <div className="cosmic-card rounded-xl p-5">
          <h3 className="font-cinzel text-xs tracking-widest uppercase text-purple-300/50 mb-4" style={{ fontFamily: "'Cinzel', serif" }}>Lunar Phase Guide</h3>
          <div className="space-y-3">
            {MOON_INTENTIONS.map((m) => (
              <div key={m.phase} className={`flex items-start gap-3 p-2 rounded-lg transition-all ${moonAge >= m.range[0]! && moonAge < m.range[1]! ? "ring-1" : ""}`}
                style={{ borderColor: moonAge >= m.range[0]! && moonAge < m.range[1]! ? m.color + "60" : "transparent", background: moonAge >= m.range[0]! && moonAge < m.range[1]! ? m.color + "10" : "" }}>
                <div className="text-lg">🌙</div>
                <div>
                  <div className="text-xs font-cinzel mb-0.5" style={{ color: m.color, fontFamily: "'Cinzel', serif" }}>{m.phase}</div>
                  <div className="text-xs text-purple-300/50" style={{ fontFamily: "'Crimson Pro', serif" }}>{m.energy}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
