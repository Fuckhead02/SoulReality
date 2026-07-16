import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";

const API = import.meta.env.BASE_URL.replace(/\/$/, "");

const AGES = [
  { id: "inner_child_3", age: 3, label: "3 years old", color: "#f9a8d4", symbol: "🌸", vibe: "Pure wonder. Innocent and open." },
  { id: "inner_child_7", age: 7, label: "7 years old", color: "#93c5fd", symbol: "⭐", vibe: "Learning the world's rules. First real heartbreaks." },
  { id: "inner_child_12", age: 12, label: "12 years old", color: "#86efac", symbol: "🌿", vibe: "Navigating identity. Learning to fit in." },
  { id: "inner_child_16", age: 16, label: "16 years old", color: "#fca5a5", symbol: "🔥", vibe: "Passionate, searching, beautifully lost." },
];

type Message = { role: "user" | "assistant"; content: string };

export default function InnerChildPage() {
  const [, setLocation] = useLocation();
  const [ageGuide, setAgeGuide] = useState(AGES[0]!);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [started, setStarted] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const startSession = async () => {
    const r = await fetch(`${API}/api/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guideId: ageGuide.id, isCouncil: false, title: `Inner Child — Age ${ageGuide.age}` }),
    });
    const s = await r.json() as { id: number };
    setSessionId(s.id);
    setMessages([]);
    setStarted(true);

    // Send opening message from the inner child
    await sendMessage(s.id, "Hello. I'm here. Will you talk with me?");
  };

  const sendMessage = async (sid: number, userMsg: string) => {
    const newMessages: Message[] = [...messages, { role: "user", content: userMsg }];
    setMessages(newMessages);
    setInput("");
    setStreaming(true);

    const profile = localStorage.getItem("sm_profile_snapshot") ?? "";
    const res = await fetch(`${API}/api/sessions/${sid}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: userMsg, profileSnapshot: profile || undefined }),
    });

    let assistantText = "";
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    const reader = res.body?.getReader();
    const decoder = new TextDecoder();
    if (!reader) { setStreaming(false); return; }

    let buffer = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        try {
          const parsed = JSON.parse(line.slice(6)) as { content?: string; done?: boolean };
          if (parsed.content) {
            assistantText += parsed.content;
            setMessages((prev) => {
              const next = [...prev];
              next[next.length - 1] = { role: "assistant", content: assistantText };
              return next;
            });
          }
        } catch { /* ignore */ }
      }
    }
    setStreaming(false);
  };

  const handleSend = () => {
    if (!input.trim() || streaming || !sessionId) return;
    sendMessage(sessionId, input.trim());
  };

  const reset = () => { setStarted(false); setMessages([]); setSessionId(null); };

  return (
    <div className="min-h-screen flex flex-col px-4 py-8">
      <div className="max-w-2xl mx-auto w-full flex flex-col flex-1">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-6">
          <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">← Return</button>
          <div className="text-4xl mb-2">🌿</div>
          <h1 className="text-4xl font-cinzel mb-2" style={{ fontFamily: "'Cinzel Decorative', serif", color: ageGuide.color }}>Inner Child Sanctuary</h1>
          <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>A sacred meeting place. You are safe here.</p>
        </motion.div>

        {!started ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="cosmic-card rounded-xl p-5">
              <h3 className="font-cinzel text-purple-200 text-sm tracking-widest uppercase mb-4" style={{ fontFamily: "'Cinzel', serif" }}>Choose an Age to Meet</h3>
              <div className="grid grid-cols-2 gap-3">
                {AGES.map((a) => (
                  <motion.button key={a.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => setAgeGuide(a)}
                    className={`p-4 rounded-xl text-center cursor-pointer transition-all ${ageGuide.id === a.id ? "ring-1" : "cosmic-card"}`}
                    style={{ borderColor: ageGuide.id === a.id ? a.color : "transparent", background: ageGuide.id === a.id ? a.color + "10" : "" }}>
                    <div className="text-2xl mb-1">{a.symbol}</div>
                    <div className="text-sm font-cinzel mb-1" style={{ color: a.color, fontFamily: "'Cinzel', serif" }}>{a.label}</div>
                    <div className="text-xs text-purple-300/50" style={{ fontFamily: "'Crimson Pro', serif" }}>{a.vibe}</div>
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="cosmic-card rounded-xl p-4 text-sm text-purple-300/60" style={{ fontFamily: "'Crimson Pro', serif" }}>
              <p>This sanctuary is a safe space for reparenting dialogue. Your inner child will speak to you — sharing what they felt, what they needed, what they wish you knew. Respond with presence and love.</p>
            </div>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={startSession}
              className="w-full py-4 rounded-xl font-cinzel text-sm tracking-widest uppercase cursor-pointer"
              style={{ background: `linear-gradient(135deg, ${ageGuide.color}40, ${ageGuide.color}20)`, color: ageGuide.color, border: `1px solid ${ageGuide.color}40`, fontFamily: "'Cinzel', serif" }}>
              Enter the Sanctuary — Meet Your {ageGuide.age}-Year-Old Self
            </motion.button>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col flex-1">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 px-1">
              <div className="flex items-center gap-2">
                <span className="text-xl">{ageGuide.symbol}</span>
                <span className="text-sm font-cinzel" style={{ color: ageGuide.color, fontFamily: "'Cinzel', serif" }}>
                  Your {ageGuide.age}-Year-Old Self
                </span>
              </div>
              <button onClick={reset} className="text-xs text-purple-400/40 hover:text-purple-300 transition-colors cursor-pointer">Change Age</button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1" style={{ maxHeight: "50vh" }}>
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "text-purple-100" : "text-purple-100"}`}
                    style={{
                      background: m.role === "user" ? "rgba(109,40,217,0.3)" : ageGuide.color + "15",
                      border: m.role === "user" ? "1px solid #7c3aed40" : `1px solid ${ageGuide.color}30`,
                      fontFamily: "'Crimson Pro', serif", fontSize: "1.05rem"
                    }}>
                    {m.content}
                    {m.role === "assistant" && streaming && i === messages.length - 1 && (
                      <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.8 }} style={{ color: ageGuide.color }}>▋</motion.span>
                    )}
                  </div>
                </motion.div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="flex gap-3">
              <input value={input} onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                placeholder="Speak gently, with love…"
                disabled={streaming}
                className="flex-1 bg-transparent border border-purple-500/20 rounded-xl px-4 py-3 text-sm text-purple-100 placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50 disabled:opacity-50" />
              <motion.button whileTap={{ scale: 0.95 }} onClick={handleSend} disabled={!input.trim() || streaming}
                className="px-4 py-3 rounded-xl text-sm cursor-pointer disabled:opacity-40 transition-all"
                style={{ background: ageGuide.color + "30", color: ageGuide.color, border: `1px solid ${ageGuide.color}40` }}>
                ↑
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
