import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListGratitudeEntries,
  useCreateGratitudeEntry,
  getListGratitudeEntriesQueryKey
} from "@workspace/api-client-react";

export default function GratitudeAlchemyPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: entries = [] } = useListGratitudeEntries();
  const createEntry = useCreateGratitudeEntry({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListGratitudeEntriesQueryKey() });
        setContent("");
      }
    }
  });

  const [mode, setMode] = useState<"daily" | "pain_to_gold" | "letter">("daily");
  const [content, setContent] = useState("");

  const handleSubmit = () => {
    if (!content.trim()) return;
    createEntry.mutate({ data: { mode, content } });
  };

  const getModeInfo = (m: string) => {
    switch(m) {
      case "daily": return { icon: "☀", label: "Daily Gratitude", prompt: "List what you are grateful for today...", color: "#fde68a" };
      case "pain_to_gold": return { icon: "🔥", label: "Pain to Gold", prompt: "Name a current difficulty to transmute...", color: "#fca5a5" };
      case "letter": return { icon: "✍", label: "Gratitude Letter", prompt: "Write a letter to someone who needs to hear it...", color: "#c4b5fd" };
      default: return { icon: "✨", label: "Gratitude", prompt: "...", color: "#e9d5ff" };
    }
  };

  const currentModeInfo = getModeInfo(mode);

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-4 py-8 overflow-y-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 w-full max-w-3xl">
        <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">
          ← Return
        </button>
        <div className="text-4xl mb-3 text-glow-gold">🜄</div>
        <h1 className="text-4xl md:text-5xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>
          Gratitude Alchemy
        </h1>
        <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
          Transmute the lead of suffering into the gold of presence.
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl space-y-8">
        
        {/* Tabs */}
        <div className="flex gap-2 p-1 rounded-xl bg-purple-900/20 border border-purple-500/20">
          {(["daily", "pain_to_gold", "letter"] as const).map(m => {
            const info = getModeInfo(m);
            return (
              <button 
                key={m}
                onClick={() => { setMode(m); setContent(""); }}
                className={`flex-1 py-3 text-sm font-cinzel uppercase tracking-widest rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 ${mode === m ? "bg-purple-800/40 text-purple-100 ring-1 ring-purple-400/50" : "text-purple-400/50 hover:text-purple-300 hover:bg-purple-800/20"}`}
              >
                <span>{info.icon}</span> <span className="hidden sm:inline">{info.label}</span>
              </button>
            )
          })}
        </div>

        {/* Input Area */}
        <div className="cosmic-card rounded-xl p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: currentModeInfo.color }} />
          
          <h2 className="text-xl font-cinzel text-purple-200 mb-4 flex items-center gap-3">
            <span style={{ color: currentModeInfo.color }}>{currentModeInfo.icon}</span>
            {currentModeInfo.label}
          </h2>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={currentModeInfo.prompt}
            className="w-full h-40 bg-transparent text-purple-100 border border-purple-500/20 rounded-lg px-4 py-3 text-base placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50 resize-none mb-4"
            style={{ fontFamily: "'Crimson Pro', serif" }}
          />

          <div className="flex justify-end">
            <button 
              onClick={handleSubmit}
              disabled={!content.trim() || createEntry.isPending}
              className="px-8 py-3 rounded-lg font-cinzel text-sm tracking-widest uppercase transition-all disabled:opacity-50 cursor-pointer"
              style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff" }}
            >
              {createEntry.isPending ? "Transmuting..." : "Transmute"}
            </button>
          </div>
          
          <AnimatePresence>
            {createEntry.data?.aiResponse && (
              <motion.div 
                initial={{ opacity: 0, height: 0, marginTop: 0 }} 
                animate={{ opacity: 1, height: "auto", marginTop: 24 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                className="overflow-hidden"
              >
                <div className="p-5 rounded-lg bg-black/30 border border-purple-500/20">
                  <p className="text-xs text-purple-400/50 uppercase tracking-widest mb-2">The Oracle Responds</p>
                  <p className="text-purple-100/90 leading-relaxed italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
                    {createEntry.data.aiResponse}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Journal */}
        {entries.length > 0 && (
          <div className="pt-8">
            <h2 className="text-2xl font-cinzel text-purple-200 text-center mb-6" style={{ fontFamily: "'Cinzel', serif" }}>
              The Golden Archive
            </h2>
            <div className="space-y-4">
              {entries.map(entry => {
                const info = getModeInfo(entry.mode);
                return (
                  <div key={entry.id} className="cosmic-card p-5 rounded-xl border-l-2" style={{ borderLeftColor: info.color }}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg" style={{ color: info.color }}>{info.icon}</span>
                      <span className="text-xs text-purple-400/60 uppercase tracking-widest">{info.label}</span>
                      <span className="text-xs text-purple-400/30 ml-auto">
                        {entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : ""}
                      </span>
                    </div>
                    <p className="text-purple-100 mb-4 whitespace-pre-wrap" style={{ fontFamily: "'Crimson Pro', serif" }}>
                      {entry.content}
                    </p>
                    {entry.aiResponse && (
                      <div className="pl-4 border-l border-purple-500/30 py-1">
                        <p className="text-sm text-purple-300/80 italic leading-relaxed" style={{ fontFamily: "'Crimson Pro', serif" }}>
                          {entry.aiResponse}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </motion.div>
    </div>
  );
}
