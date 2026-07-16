import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListDreams,
  useCreateDream,
  useDeleteDream,
  getListDreamsQueryKey
} from "@workspace/api-client-react";

export default function DreamAnalyzerPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: dreams = [] } = useListDreams();
  
  const createDream = useCreateDream({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDreamsQueryKey() });
        setDreamText("");
        setEmotions("");
        setLifeContext("");
        setDreamTag("");
        setViewMode("list");
      }
    }
  });

  const deleteDream = useDeleteDream({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListDreamsQueryKey() })
    }
  });

  const [viewMode, setViewMode] = useState<"list" | "create">("create");
  const [dreamText, setDreamText] = useState("");
  const [emotions, setEmotions] = useState("");
  const [lifeContext, setLifeContext] = useState("");
  const [dreamTag, setDreamTag] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const handleSubmit = () => {
    if (!dreamText.trim()) return;
    createDream.mutate({ 
      data: { 
        dreamText, 
        emotions: emotions || undefined, 
        lifeContext: lifeContext || undefined, 
        dreamTag: dreamTag || undefined 
      } 
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-4 py-8 overflow-y-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 w-full max-w-3xl">
        <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">
          ← Return
        </button>
        <div className="text-4xl mb-3 text-glow">👁</div>
        <h1 className="text-4xl md:text-5xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>
          The Dream Archive
        </h1>
        <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
          Unravel the symbolic language of the unconscious.
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-3xl">
        
        {/* Toggle View */}
        <div className="flex justify-center mb-8">
          <div className="flex bg-purple-900/20 rounded-full p-1 border border-purple-500/20">
            <button 
              onClick={() => setViewMode("create")}
              className={`px-6 py-2 rounded-full text-sm font-cinzel uppercase tracking-widest transition-all cursor-pointer ${viewMode === "create" ? "bg-purple-800/60 text-purple-100" : "text-purple-400/60 hover:text-purple-300"}`}
            >
              Record Dream
            </button>
            <button 
              onClick={() => setViewMode("list")}
              className={`px-6 py-2 rounded-full text-sm font-cinzel uppercase tracking-widest transition-all cursor-pointer ${viewMode === "list" ? "bg-purple-800/60 text-purple-100" : "text-purple-400/60 hover:text-purple-300"}`}
            >
              Archive ({dreams.length})
            </button>
          </div>
        </div>

        {viewMode === "create" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="cosmic-card p-6 md:p-8 rounded-xl space-y-6">
            <div>
              <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-3">The Vision</label>
              <textarea
                value={dreamText}
                onChange={(e) => setDreamText(e.target.value)}
                placeholder="I found myself in a house with too many rooms..."
                className="w-full h-48 bg-black/30 text-purple-100 border border-purple-500/20 rounded-lg px-4 py-3 text-base placeholder-purple-400/20 focus:outline-none focus:border-purple-400/50 resize-none"
                style={{ fontFamily: "'Crimson Pro', serif" }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-3">Dominant Emotion</label>
                <input
                  type="text"
                  value={emotions}
                  onChange={(e) => setEmotions(e.target.value)}
                  placeholder="Fear, awe, confusion..."
                  className="w-full bg-black/30 text-purple-100 border border-purple-500/20 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-purple-400/50"
                />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-3">Waking Context</label>
                <input
                  type="text"
                  value={lifeContext}
                  onChange={(e) => setLifeContext(e.target.value)}
                  placeholder="Starting a new job soon..."
                  className="w-full bg-black/30 text-purple-100 border border-purple-500/20 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-purple-400/50"
                />
              </div>
            </div>

            <div>
              <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-3">Tag (Optional)</label>
              <div className="flex flex-wrap gap-2">
                {["recurring", "nightmare", "lucid", "prophetic"].map(tag => (
                  <button 
                    key={tag}
                    onClick={() => setDreamTag(dreamTag === tag ? "" : tag)}
                    className={`px-4 py-1.5 rounded-full text-xs tracking-widest uppercase border transition-colors cursor-pointer ${dreamTag === tag ? "border-purple-400 bg-purple-500/20 text-purple-100" : "border-purple-500/20 text-purple-400/50 hover:border-purple-400/40"}`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-purple-500/20 flex justify-end">
              <button 
                onClick={handleSubmit}
                disabled={!dreamText.trim() || createDream.isPending}
                className="px-8 py-3 rounded-lg font-cinzel text-sm tracking-widest uppercase transition-all disabled:opacity-50 cursor-pointer"
                style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff" }}
              >
                {createDream.isPending ? "Consulting Jung..." : "Analyze Symbolism"}
              </button>
            </div>
            
            {createDream.data && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-8">
                <div className="p-6 rounded-xl border border-purple-400/30 bg-purple-900/10">
                  <h3 className="text-lg font-cinzel text-purple-200 mb-4 flex items-center gap-2">
                    <span>✦</span> Jungian Synthesis
                  </h3>
                  <div className="text-purple-100/90 leading-relaxed whitespace-pre-wrap" style={{ fontFamily: "'Crimson Pro', serif" }}>
                    {createDream.data.interpretation}
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {viewMode === "list" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {dreams.length === 0 ? (
              <div className="text-center py-12 text-purple-400/50 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
                The archive slumbers. No dreams recorded yet.
              </div>
            ) : (
              dreams.map(dream => (
                <div key={dream.id} className="cosmic-card rounded-xl overflow-hidden">
                  <div 
                    className="p-5 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center cursor-pointer hover:bg-purple-900/10 transition-colors"
                    onClick={() => setExpandedId(expandedId === dream.id ? null : dream.id)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-sm text-purple-300/80 font-cinzel">
                          {dream.createdAt ? new Date(dream.createdAt).toLocaleDateString() : "Unknown Date"}
                        </span>
                        {dream.dreamTag && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full border border-purple-500/30 text-purple-400/80 uppercase tracking-widest">
                            {dream.dreamTag}
                          </span>
                        )}
                      </div>
                      <p className="text-purple-100 line-clamp-2" style={{ fontFamily: "'Crimson Pro', serif" }}>
                        {dream.dreamText}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={(e) => { e.stopPropagation(); deleteDream.mutate({ id: dream.id }); }}
                        className="text-purple-400/30 hover:text-red-400 transition-colors px-2 py-1"
                      >
                        ×
                      </button>
                      <span className={`transform transition-transform text-purple-400/50 ${expandedId === dream.id ? "rotate-180" : ""}`}>
                        ▼
                      </span>
                    </div>
                  </div>
                  
                  <AnimatePresence>
                    {expandedId === dream.id && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }} 
                        animate={{ height: "auto", opacity: 1 }} 
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-black/20"
                      >
                        <div className="p-5 md:p-6 border-t border-purple-500/10 space-y-6">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {dream.emotions && (
                              <div>
                                <h4 className="text-[10px] uppercase tracking-widest text-purple-400/60 mb-1">Emotion</h4>
                                <p className="text-purple-200/90 text-sm" style={{ fontFamily: "'Crimson Pro', serif" }}>{dream.emotions}</p>
                              </div>
                            )}
                            {dream.lifeContext && (
                              <div>
                                <h4 className="text-[10px] uppercase tracking-widest text-purple-400/60 mb-1">Context</h4>
                                <p className="text-purple-200/90 text-sm" style={{ fontFamily: "'Crimson Pro', serif" }}>{dream.lifeContext}</p>
                              </div>
                            )}
                          </div>
                          
                          <div className="pl-4 border-l border-purple-400/30">
                            <h4 className="text-[10px] uppercase tracking-widest text-purple-400/60 mb-2">Interpretation</h4>
                            <div className="text-purple-100/90 text-sm md:text-base leading-relaxed whitespace-pre-wrap" style={{ fontFamily: "'Crimson Pro', serif" }}>
                              {dream.interpretation}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))
            )}
          </motion.div>
        )}

      </motion.div>
    </div>
  );
}
