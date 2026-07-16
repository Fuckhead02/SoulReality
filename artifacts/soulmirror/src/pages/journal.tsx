import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { ArrowLeft, Plus, Trash2, BookOpen } from "lucide-react";
import { getGuide } from "@/lib/guides";
import { useListJournalEntries, useCreateJournalEntry, useDeleteJournalEntry } from "@workspace/api-client-react";

const EMOTIONAL_WEATHERS = [
  "☀️ Radiant", "🌤 Clearing", "⛅ Cloudy", "🌧 Stormy",
  "🌪 Turbulent", "🌙 Reflective", "⭐ Inspired", "🌊 Flowing",
];

export default function JournalPage() {
  const [, setLocation] = useLocation();
  const [isWriting, setIsWriting] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [weather, setWeather] = useState("");

  const { data: entries = [], refetch } = useListJournalEntries();
  const createEntry = useCreateJournalEntry({
    mutation: { onSuccess: () => { refetch(); setIsWriting(false); setTitle(""); setContent(""); setWeather(""); } },
  });
  const deleteEntry = useDeleteJournalEntry({
    mutation: { onSuccess: () => refetch() },
  });

  useEffect(() => {
    const pending = JSON.parse(localStorage.getItem("soulmirror_journal_pending") ?? "[]");
    if (pending.length > 0) {
      localStorage.removeItem("soulmirror_journal_pending");
      pending.forEach((p: { title: string; content: string; guideId?: string; entryType?: string }) => {
        createEntry.mutate({
          data: {
            title: p.title,
            content: p.content,
            guideId: p.guideId ?? null,
            entryType: p.entryType ?? "wisdom",
            emotionalWeather: null,
          },
        });
      });
    }
  }, []);

  const handleSave = () => {
    if (!title.trim() || !content.trim()) return;
    createEntry.mutate({
      data: {
        title: title.trim(),
        content: content.trim(),
        entryType: "reflection",
        guideId: null,
        emotionalWeather: weather || null,
      },
    });
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden relative">
      <div className="flex items-center gap-3 px-4 py-3 cosmic-card border-b border-purple-900/30 flex-shrink-0 z-10">
        <button onClick={() => setLocation("/")} className="text-purple-400 hover:text-purple-200 p-1">
          <ArrowLeft size={18} />
        </button>
        <BookOpen size={18} className="text-purple-400" />
        <h2 className="font-cinzel text-sm font-semibold text-purple-100 flex-1" style={{ fontFamily: "'Cinzel', serif" }}>
          Soul Journal
        </h2>
        <button
          onClick={() => setIsWriting(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-purple-200 border border-purple-700/40 hover:border-purple-500/60 transition-colors"
        >
          <Plus size={12} />
          New Entry
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 z-10">
        <AnimatePresence>
          {isWriting && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="cosmic-card rounded-xl p-5 mb-5"
            >
              <h3 className="font-cinzel text-sm text-purple-200 mb-4" style={{ fontFamily: "'Cinzel', serif" }}>
                New Reflection
              </h3>
              <input
                type="text"
                placeholder="Give this entry a title…"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-transparent border border-purple-800/40 rounded-lg px-3 py-2 text-sm text-purple-100 placeholder-purple-400/40 mb-3 focus:outline-none focus:border-purple-600/60"
              />
              <div className="flex flex-wrap gap-2 mb-3">
                {EMOTIONAL_WEATHERS.map((w) => (
                  <button
                    key={w}
                    onClick={() => setWeather(weather === w ? "" : w)}
                    className={`px-2.5 py-1 rounded-full text-xs transition-all ${
                      weather === w
                        ? "bg-purple-700/50 border border-purple-500/60 text-purple-100"
                        : "border border-purple-800/30 text-purple-400/60 hover:border-purple-600/40"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
              <textarea
                placeholder="What is your soul reflecting on today?…"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                className="w-full bg-transparent border border-purple-800/40 rounded-lg px-3 py-2 text-sm text-purple-100 placeholder-purple-400/40 resize-none focus:outline-none focus:border-purple-600/60 mb-3"
                style={{ fontFamily: "'Crimson Pro', serif", fontSize: "1rem" }}
              />
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setIsWriting(false)}
                  className="px-4 py-2 text-xs text-purple-400 hover:text-purple-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!title.trim() || !content.trim() || createEntry.isPending}
                  className="px-4 py-2 text-xs rounded-lg bg-purple-700/40 border border-purple-600/40 text-purple-200 hover:bg-purple-700/60 transition-colors disabled:opacity-40"
                >
                  Save Entry ✦
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {entries.length === 0 && !isWriting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="text-5xl mb-4">📖</div>
            <h3 className="font-cinzel text-base text-purple-300/60 mb-2" style={{ fontFamily: "'Cinzel', serif" }}>
              Your journal awaits
            </h3>
            <p className="text-sm text-purple-400/40 italic max-w-xs" style={{ fontFamily: "'Crimson Pro', serif" }}>
              Capture the wisdom from your conversations, or write your own reflections here.
            </p>
            <button
              onClick={() => setIsWriting(true)}
              className="mt-6 px-5 py-2.5 rounded-lg border border-purple-700/40 text-purple-300/60 hover:text-purple-200 hover:border-purple-600/60 transition-colors text-sm"
            >
              Write your first entry
            </button>
          </motion.div>
        )}

        <div className="space-y-4">
          <AnimatePresence>
            {entries.map((entry, i) => {
              const guide = entry.guideId ? getGuide(entry.guideId) : null;
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: i * 0.05 }}
                  className="cosmic-card rounded-xl p-5 group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-cinzel text-sm text-purple-100 font-semibold" style={{ fontFamily: "'Cinzel', serif" }}>
                        {entry.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        {entry.emotionalWeather && (
                          <span className="text-xs text-purple-400/60">{entry.emotionalWeather}</span>
                        )}
                        {guide && (
                          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${guide.glowColor}`, color: guide.color, border: `1px solid ${guide.color}30` }}>
                            {guide.symbol} {guide.title}
                          </span>
                        )}
                        {entry.entryType === "wisdom" && !guide && (
                          <span className="text-xs text-purple-400/50">🌌 Council Wisdom</span>
                        )}
                        <span className="text-xs text-purple-400/30">
                          {entry.createdAt ? new Date(entry.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteEntry.mutate({ id: entry.id })}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-purple-400/40 hover:text-red-400 p-1"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <p className="text-sm text-purple-200/60 leading-relaxed line-clamp-3" style={{ fontFamily: "'Crimson Pro', serif", fontSize: "0.95rem" }}>
                    {entry.content}
                  </p>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
