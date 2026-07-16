import { useState, useRef, useEffect, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Send, ArrowLeft, BookOpen, AlertTriangle, ChevronDown, ChevronUp, Star } from "lucide-react";
import { GUIDES, getMoonPhase, getGuide } from "@/lib/guides";
import { microInteractions } from "@/lib/microInteractions";
import BirthChartVisual from "@/components/BirthChartVisual";
import { fetchAstrologyChart, type AstrologyChartResponse } from "@/lib/astrology";
import { useAmbientMusic } from "@/lib/musicPlayer";
import { CHAMBER_MUSIC } from "@/lib/musicLibrary";
import MiniPlayerControls from "@/components/music/MiniPlayerControls";

interface Message {
  id: number | string;
  role: "user" | "assistant";
  guideId?: string | null;
  content: string;
  streaming?: boolean;
}

interface Session {
  id: number;
  guideId: string | null;
  isCouncil: boolean;
  title: string | null;
  messages: Message[];
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

async function createSession(guideId: string | null, isCouncil: boolean): Promise<Session> {
  const r = await fetch(`${BASE}/api/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ guideId, isCouncil, title: null }),
  });
  return r.json();
}

const CRISIS_HELP = `🆘 **If you're in crisis, please reach out:**
- **988 Suicide & Crisis Lifeline:** Call or text **988**
- **Crisis Text Line:** Text HOME to **741741**
- **Emergency:** Call **911**

You matter. Help is available right now.`;

function buildProfileSnapshot(isAstrologer: boolean): string | null {
  const stored = localStorage.getItem("soulmirror_profile");
  if (!stored) return null;
  try {
    const p = JSON.parse(stored);
    let snap = "";
    if (p.sunSign) snap += `Sun Sign: ${p.sunSign}`;
    if (p.soulSeason) snap += `, Soul Season: ${p.soulSeason}`;
    if (p.burningQuestion) snap += `, Burning Question: ${p.burningQuestion}`;
    if (isAstrologer) {
      if (p.birthDate) snap += `, Birth Date: ${p.birthDate}`;
      if (p.birthTime) snap += `, Birth Time: ${p.birthTime}`;
      if (p.birthLat) snap += `, Birth Lat: ${p.birthLat}`;
      if (p.birthLng) snap += `, Birth Lng: ${p.birthLng}`;
    }
    return snap || null;
  } catch {
    return null;
  }
}

export default function ChatPage() {
  const { guideId } = useParams<{ guideId: string }>();
  const [, setLocation] = useLocation();
  const isCouncil = guideId === "council";
  const isAstrologer = guideId === "astrologer";
  const guide = isCouncil ? null : getGuide(guideId ?? "stoic");
  const guideColor = isCouncil ? "#a5f3fc" : (guide?.color ?? "#c4b5fd");
  const guideGlow = isCouncil ? "rgba(165,243,252,0.35)" : (guide?.glowColor ?? "rgba(196,181,253,0.35)");
  const musicCategory = CHAMBER_MUSIC[isCouncil ? "council" : (guideId ?? "stoic")] ?? "zen-tibet";
  useAmbientMusic(musicCategory);

  const [sessionId, setSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);

  // Astrologer-specific state
  const [chartData, setChartData] = useState<AstrologyChartResponse | null>(null);
  const [chartOpen, setChartOpen] = useState(false);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const moonPhase = getMoonPhase();

  useEffect(() => {
    async function init() {
      const session = await createSession(isCouncil ? null : (guideId ?? "stoic"), isCouncil);
      setSessionId(session.id);
    }
    init();
  }, [guideId, isCouncil]);

  // Load birth chart for astrologer
  useEffect(() => {
    if (!isAstrologer) return;
    async function loadChart() {
      try {
        // Get birth data from profile + localStorage
        const profileData = JSON.parse(localStorage.getItem("soulmirror_profile") ?? "{}");
        const birthDb = localStorage.getItem("soulmirror_profile_birth");
        const birthData = birthDb ? JSON.parse(birthDb) : profileData;
        const birthDate = birthData.birthDate;
        if (!birthDate) return;

        setChartLoading(true);
        setChartError(null);
        const result = await fetchAstrologyChart(
          birthDate,
          birthData.birthTime,
          birthData.birthLat ? parseFloat(birthData.birthLat) : undefined,
          birthData.birthLng ? parseFloat(birthData.birthLng) : undefined,
        );
        setChartData(result);
      } catch (err) {
        setChartError("Could not calculate chart. Ensure your birth date is saved in your profile.");
      } finally {
        setChartLoading(false);
      }
    }
    loadChart();
  }, [isAstrologer]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || !sessionId || isStreaming) return;
    const content = input.trim();
    setInput("");
    setSessionStarted(true);

    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", content };
    setMessages((prev) => [...prev, userMsg]);

    const profileSnapshot = buildProfileSnapshot(isAstrologer);

    const assistantId = `a-${Date.now()}`;
    setMessages((prev) => [...prev, { id: assistantId, role: "assistant", guideId: isCouncil ? null : guideId, content: "", streaming: true }]);
    setIsStreaming(true);

    try {
      abortRef.current = new AbortController();
      const res = await fetch(`${BASE}/api/sessions/${sessionId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, profileSnapshot }),
        signal: abortRef.current.signal,
      });

      if (res.headers.get("content-type")?.includes("application/json")) {
        const data = await res.json();
        if (data.crisis) {
          setShowCrisis(true);
          setMessages((prev) =>
            prev.map((m) => m.id === assistantId ? { ...m, content: data.response ?? CRISIS_HELP, streaming: false } : m)
          );
          setIsStreaming(false);
          return;
        }
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.done) {
                setMessages((prev) =>
                  prev.map((m) => m.id === assistantId ? { ...m, streaming: false } : m)
                );
              } else if (data.content) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: m.content + data.content } : m
                  )
                );
              }
            } catch { /* ignore */ }
          }
        }
      }
    } catch (err: unknown) {
      if ((err as Error).name === "AbortError") return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, content: "The cosmos fell silent. Please try again.", streaming: false } : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  }, [input, sessionId, isStreaming, guideId, isCouncil, isAstrologer]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSaveToJournal = (content: string) => {
    const title = `${guide?.title ?? "Council"} Wisdom — ${new Date().toLocaleDateString()}`;
    const entries = JSON.parse(localStorage.getItem("soulmirror_journal_pending") ?? "[]");
    entries.push({ title, content, guideId: isCouncil ? null : guideId, entryType: "wisdom" });
    localStorage.setItem("soulmirror_journal_pending", JSON.stringify(entries));
    alert("Saved to Soul Journal ✦");
  };

  const guideName = isCouncil ? "The Grand Council" : (guide?.name ?? "Guide");
  const guideSymbol = isCouncil ? "🌌" : (guide?.symbol ?? "✦");

  return (
    <div className="flex flex-col h-screen overflow-hidden relative page-enter">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 cosmic-card border-b border-purple-900/30 flex-shrink-0 z-10">
        <button
          onClick={() => setLocation("/")}
          className="text-purple-400 hover:text-purple-200 transition-colors p-1"
        >
          <ArrowLeft size={18} />
        </button>
        <motion.span
          className="text-xl"
          animate={{ filter: [`drop-shadow(0 0 4px ${guideGlow})`, `drop-shadow(0 0 12px ${guideGlow})`, `drop-shadow(0 0 4px ${guideGlow})`] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          style={{ color: guideColor }}
        >
          {guideSymbol}
        </motion.span>
        <div className="flex-1">
          <h2 className="font-cinzel text-sm font-semibold" style={{ fontFamily: "'Cinzel', serif", color: guideColor }}>
            {guideName}
          </h2>
          <p className="text-xs text-purple-400/50">{moonPhase}</p>
        </div>
        <button onClick={() => setLocation("/journal")} className="text-purple-400 hover:text-purple-200 p-1 transition-colors">
          <BookOpen size={16} />
        </button>
        <MiniPlayerControls accentColor={guideColor} />
        {isAstrologer && (
          <button
            onClick={() => setChartOpen((v) => !v)}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg transition-all"
            style={{
              background: chartOpen ? "rgba(196,181,253,0.15)" : "rgba(196,181,253,0.08)",
              border: "1px solid rgba(196,181,253,0.25)",
              color: "#c4b5fd",
              fontFamily: "'Cinzel', serif",
              fontSize: "0.65rem",
              letterSpacing: "0.04em",
            }}
          >
            <Star size={10} />
            Chart
            {chartOpen ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
          </button>
        )}
      </div>

      {/* Crisis Banner */}
      <AnimatePresence>
        {showCrisis && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-red-950/80 border border-red-800/50 px-4 py-3 text-sm text-red-200 flex items-start gap-2 flex-shrink-0"
          >
            <AlertTriangle size={16} className="mt-0.5 flex-shrink-0 text-red-400" />
            <div>
              <strong>You're not alone.</strong> Please reach out to a crisis line right now —{" "}
              <strong>988</strong> (call/text) or text HOME to <strong>741741</strong>.
              <button onClick={() => setShowCrisis(false)} className="ml-2 text-red-400 hover:text-red-200">✕</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Birth Chart Panel (astrologer only) */}
      <AnimatePresence>
        {isAstrologer && chartOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="overflow-hidden flex-shrink-0 border-b border-purple-900/30"
            style={{ background: "rgba(6,4,20,0.95)" }}
          >
            <div className="px-4 py-4 flex flex-col items-center">
              {chartLoading && (
                <div className="flex items-center gap-3 py-8 text-purple-400/50">
                  <div className="flex gap-1">
                    <span className="loading-dot w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <span className="loading-dot w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <span className="loading-dot w-1.5 h-1.5 rounded-full bg-purple-400" />
                  </div>
                  <span className="text-xs" style={{ fontFamily: "'Cinzel', serif" }}>Calculating celestial positions…</span>
                </div>
              )}

              {chartError && (
                <div className="py-6 text-center">
                  <p className="text-xs text-purple-400/50 mb-3" style={{ fontFamily: "'Crimson Pro', serif" }}>{chartError}</p>
                  <button
                    onClick={() => setLocation("/profile")}
                    className="text-xs px-3 py-1.5 rounded-lg"
                    style={{
                      background: "rgba(196,181,253,0.1)",
                      border: "1px solid rgba(196,181,253,0.2)",
                      color: "#c4b5fd",
                      fontFamily: "'Cinzel', serif",
                    }}
                  >
                    ✦ Add Birth Date
                  </button>
                </div>
              )}

              {chartData && !chartLoading && (
                <div className="w-full max-w-sm">
                  <div className="text-center mb-3">
                    <p className="text-xs text-purple-400/40 uppercase tracking-widest" style={{ fontFamily: "'Cinzel', serif" }}>
                      ✦ Natal Chart ✦
                    </p>
                    {chartData.transits.moonPhase && (
                      <p className="text-xs text-purple-300/40 mt-1" style={{ fontFamily: "'Crimson Pro', serif" }}>
                        {chartData.transits.moonPhase.emoji} {chartData.transits.moonPhase.name} · {chartData.transits.moonPhase.illumination}% illuminated
                      </p>
                    )}
                  </div>

                  <div className="flex justify-center">
                    <BirthChartVisual chart={chartData.chart} size={320} />
                  </div>

                  {/* Summary */}
                  <div className="mt-3 px-2 space-y-1">
                    {chartData.chart.planets.slice(0, 4).map((p) => (
                      <div key={p.name} className="flex items-center gap-2 text-xs text-purple-300/50">
                        <span style={{ color: "#d4af37", fontSize: "0.9rem", minWidth: "1rem" }}>{p.symbol}</span>
                        <span style={{ fontFamily: "'Cinzel', serif", color: "#c4b5fd", minWidth: "60px" }}>{p.name}</span>
                        <span style={{ fontFamily: "'Crimson Pro', serif" }}>{p.sign} {p.signDegree.toFixed(0)}° H{p.house}</span>
                        {p.retrograde && <span className="text-red-400 text-xs">℞</span>}
                      </div>
                    ))}
                    {chartData.chart.ascendant && (
                      <div className="flex items-center gap-2 text-xs text-purple-300/50 border-t border-purple-800/20 pt-1 mt-1">
                        <span style={{ color: "#d4af37", fontSize: "0.9rem", minWidth: "1rem" }}>↑</span>
                        <span style={{ fontFamily: "'Cinzel', serif", color: "#d4af37", minWidth: "60px" }}>Ascendant</span>
                        <span style={{ fontFamily: "'Crimson Pro', serif" }}>{chartData.chart.ascendant.sign} {chartData.chart.ascendant.degree.toFixed(0)}°</span>
                      </div>
                    )}
                  </div>

                  {/* Active transits */}
                  {chartData.transits.activeTransits.length > 0 && (
                    <div className="mt-3 px-2">
                      <p className="text-xs text-purple-400/35 uppercase tracking-widest mb-2" style={{ fontFamily: "'Cinzel', serif" }}>Active Transits</p>
                      <div className="space-y-1">
                        {chartData.transits.activeTransits.slice(0, 4).map((t, i) => (
                          <div key={i} className="flex items-center gap-1.5 text-xs text-purple-300/45" style={{ fontFamily: "'Crimson Pro', serif" }}>
                            <span style={{ color: t.nature === "harmonious" ? "#86efac" : t.nature === "challenging" ? "#f87171" : "#d4af37" }}>
                              {t.symbol}
                            </span>
                            <span>{t.transitPlanet} {t.aspect} natal {t.natalPlanet}</span>
                            <span className="text-purple-400/25 ml-auto">{t.orb}°</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 relative z-10">
        {!sessionStarted && messages.length === 0 && (
          <motion.div
            {...microInteractions.scaleIn}
            className="flex flex-col items-center justify-center h-full text-center py-12"
          >
            <motion.div
              className="text-6xl mb-4"
              style={{ color: guideColor, filter: `drop-shadow(0 0 20px ${guideGlow})` }}
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" as const }}
            >
              {guideSymbol}
            </motion.div>
            <h3 className="font-cinzel text-xl mb-3" style={{ fontFamily: "'Cinzel', serif", color: guideColor }}>
              {guideName}
            </h3>
            {isAstrologer && (
              <p className="text-xs text-purple-400/35 mb-2 tracking-widest uppercase" style={{ fontFamily: "'Cinzel', serif" }}>
                Celestial Weaver
              </p>
            )}
            {!isCouncil && guide && (
              <p className="text-sm text-purple-300/55 max-w-xs italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
                {isAstrologer ? "I translate the language of the cosmos into guidance for your soul. Share your question, and I will consult the stars." : guide.description}
              </p>
            )}
            {isCouncil && (
              <p className="text-sm text-purple-300/55 max-w-xs italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
                All six guides will speak as one, weaving their wisdom into a unified answer for your soul.
              </p>
            )}
            <p className="mt-6 text-xs text-purple-400/30 tracking-widest uppercase">
              Share what's on your heart
            </p>
            {isAstrologer && !chartData && (
              <button
                onClick={() => setLocation("/profile")}
                className="mt-4 text-xs px-3 py-2 rounded-lg transition-all"
                style={{
                  background: "rgba(196,181,253,0.08)",
                  border: "1px solid rgba(196,181,253,0.2)",
                  color: "#c4b5fd",
                  fontFamily: "'Cinzel', serif",
                }}
              >
                ✦ Add birth date for your natal chart
              </button>
            )}
          </motion.div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "assistant" && (
                <div
                  className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center mr-2 mt-1 text-sm"
                  style={{ background: `${guideGlow}`, border: `1px solid ${guideColor}40` }}
                >
                  <span style={{ color: guideColor }}>{guideSymbol}</span>
                </div>
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed relative group ${
                  msg.role === "user" ? "message-user rounded-br-sm" : "message-guide rounded-bl-sm"
                } ${msg.streaming ? "streaming-cursor" : ""}`}
                style={{ fontFamily: "'Crimson Pro', serif", fontSize: "1rem" }}
              >
                <MessageContent content={msg.content} />
                {msg.role === "assistant" && !msg.streaming && msg.content && (
                  <button
                    onClick={() => handleSaveToJournal(msg.content)}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-purple-400 hover:text-purple-200 p-1"
                    title="Save to Journal"
                  >
                    <BookOpen size={12} />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isStreaming && messages[messages.length - 1]?.content === "" && (
          <div className="flex justify-start">
            <div className="message-guide rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex gap-1 items-center h-4">
                <span className="loading-dot w-1.5 h-1.5 rounded-full bg-purple-400" />
                <span className="loading-dot w-1.5 h-1.5 rounded-full bg-purple-400" />
                <span className="loading-dot w-1.5 h-1.5 rounded-full bg-purple-400" />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 px-4 py-3 cosmic-card border-t border-purple-900/30 z-10">
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
            onKeyDown={handleKeyDown}
            placeholder={`Share with ${isCouncil ? "the Council" : guide?.title ?? "your guide"}…`}
            rows={1}
            className="flex-1 bg-transparent border border-purple-800/35 rounded-xl px-4 py-2.5 text-sm text-purple-100 placeholder-purple-400/35 resize-none focus:outline-none focus:border-purple-600/55 transition-colors"
            style={{ fontFamily: "'Crimson Pro', serif", fontSize: "1rem", minHeight: "42px", maxHeight: "120px" }}
            disabled={!sessionId}
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSend}
            disabled={!input.trim() || !sessionId || isStreaming}
            className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 disabled:opacity-30"
            style={{
              background: input.trim() && sessionId && !isStreaming
                ? `linear-gradient(135deg, ${guideColor}40, ${guideColor}20)`
                : "rgba(147,51,234,0.1)",
              border: `1px solid ${guideColor}40`,
              color: guideColor,
            }}
          >
            <Send size={16} />
          </motion.button>
        </div>
        <p className="text-xs text-purple-400/25 text-center mt-2">
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}

function MessageContent({ content }: { content: string }) {
  if (!content) return null;
  const parts = content.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i} className="text-purple-200">{part.slice(2, -2)}</strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}
