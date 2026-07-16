import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListSoulContracts,
  useCreateSoulContract,
  getListSoulContractsQueryKey
} from "@workspace/api-client-react";
import type { SoulContract } from "@workspace/api-client-react";

export default function SoulContractPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: contracts = [] } = useListSoulContracts();
  const createContract = useCreateSoulContract({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getListSoulContractsQueryKey() });
        setCurrentContract(data);
        setView("contract");
      }
    }
  });

  const [view, setView] = useState<"intro" | "form" | "contract" | "list">("intro");
  const [currentContract, setCurrentContract] = useState<SoulContract | null>(null);

  const [formData, setFormData] = useState({
    recurringPatterns: "",
    deepestDesires: "",
    greatestFears: "",
    meantToDo: ""
  });

  const handleSubmit = () => {
    if (!formData.recurringPatterns || !formData.deepestDesires || !formData.greatestFears || !formData.meantToDo) return;
    createContract.mutate({ data: formData });
  };

  const resetForm = () => {
    setFormData({ recurringPatterns: "", deepestDesires: "", greatestFears: "", meantToDo: "" });
    setView("intro");
  };

  const renderContract = (contract: SoulContract) => (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-3xl pb-12">
      <div className="bg-[#0f0c1b] border-2 border-purple-500/30 p-8 md:p-12 relative shadow-2xl overflow-hidden rounded-sm" style={{ boxShadow: "0 0 50px rgba(109,40,217,0.15)" }}>
        
        {/* Scroll decorative elements */}
        <div className="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-purple-900/40 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-purple-900/40 to-transparent pointer-events-none" />
        <div className="absolute top-4 left-4 text-purple-500/30 text-2xl">✥</div>
        <div className="absolute top-4 right-4 text-purple-500/30 text-2xl">✥</div>
        <div className="absolute bottom-4 left-4 text-purple-500/30 text-2xl">✥</div>
        <div className="absolute bottom-4 right-4 text-purple-500/30 text-2xl">✥</div>

        <div className="text-center mb-12">
          <div className="text-sm font-cinzel tracking-[0.3em] uppercase text-purple-400/60 mb-4">The Book of Life</div>
          <h2 className="text-4xl md:text-5xl font-cinzel text-purple-100 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif", textShadow: "0 0 10px rgba(147,51,234,0.5)" }}>
            Soul Contract
          </h2>
          <div className="w-32 h-[1px] bg-gradient-to-r from-transparent via-purple-400/50 to-transparent mx-auto mt-6" />
        </div>

        <div className="space-y-12">
          <div className="text-center">
            <h3 className="text-xs uppercase tracking-widest text-purple-400/50 mb-4 font-cinzel">The Primary Lesson</h3>
            <p className="text-xl text-purple-100/90 leading-relaxed italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
              "{contract.primaryLesson}"
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="text-center p-6 border border-purple-500/10 bg-purple-900/5">
              <h3 className="text-xs uppercase tracking-widest text-purple-400/50 mb-4 font-cinzel">The Core Gift</h3>
              <p className="text-purple-200/90" style={{ fontFamily: "'Crimson Pro', serif" }}>
                {contract.coreGift}
              </p>
            </div>
            <div className="text-center p-6 border border-purple-500/10 bg-purple-900/5">
              <h3 className="text-xs uppercase tracking-widest text-purple-400/50 mb-4 font-cinzel">The Recurring Challenge</h3>
              <p className="text-purple-200/90" style={{ fontFamily: "'Crimson Pro', serif" }}>
                {contract.recurringChallenge}
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-purple-500/20 text-center relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0f0c1b] px-4 text-purple-400/40">✦</div>
            <h3 className="text-sm uppercase tracking-widest text-purple-400/80 mb-6 font-cinzel mt-4">The Mission Statement</h3>
            <p className="text-2xl md:text-3xl text-purple-100 leading-tight font-cinzel" style={{ fontFamily: "'Cinzel', serif" }}>
              {contract.missionStatement}
            </p>
          </div>
        </div>

        <div className="mt-16 text-center text-[10px] uppercase tracking-widest text-purple-500/30 font-cinzel">
          Decreed · {contract.createdAt ? new Date(contract.createdAt).toLocaleDateString() : "Timeless"}
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-8">
        <button onClick={resetForm} className="px-8 py-3 rounded-full text-purple-300/60 border border-purple-500/20 hover:text-purple-200 font-cinzel text-sm uppercase tracking-widest transition-colors cursor-pointer">
          Draft Anew
        </button>
        <button onClick={() => setView("list")} className="px-8 py-3 rounded-full text-purple-100 bg-purple-900/40 border border-purple-500/40 hover:bg-purple-800/40 font-cinzel text-sm uppercase tracking-widest transition-colors cursor-pointer">
          View Archives
        </button>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-4 py-8 overflow-y-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 w-full max-w-4xl">
        <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors cursor-pointer">
          ← Return
        </button>
        <div className="text-4xl mb-3 text-glow-gold">📜</div>
        <h1 className="text-4xl md:text-5xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>
          The Soul Contract
        </h1>
        <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
          Remember what you agreed to before you arrived.
        </p>
      </motion.div>

      {view === "intro" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl text-center space-y-8 mt-12">
          <p className="text-lg text-purple-200/80 leading-relaxed" style={{ fontFamily: "'Crimson Pro', serif" }}>
            We arrive in this life having already agreed to certain lessons, burdens, and missions. 
            By answering four profound questions, the oracle will synthesize the underlying contract of your current incarnation.
          </p>
          
          <div className="flex flex-col gap-4 items-center pt-8">
            <button 
              onClick={() => setView("form")}
              className="px-10 py-4 rounded-xl font-cinzel text-sm tracking-widest uppercase transition-all cursor-pointer w-full max-w-sm"
              style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}
            >
              ✦ Begin the Inquiry
            </button>
            
            {contracts.length > 0 && (
              <button 
                onClick={() => setView("list")}
                className="px-8 py-3 rounded-lg text-purple-300/60 border border-purple-500/20 hover:text-purple-200 hover:bg-purple-900/20 font-cinzel text-xs uppercase tracking-widest transition-colors cursor-pointer w-full max-w-sm"
              >
                View Sacred Archives ({contracts.length})
              </button>
            )}
          </div>
        </motion.div>
      )}

      {view === "form" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-2xl space-y-8 pb-12">
          <div className="cosmic-card p-6 md:p-8 rounded-xl space-y-8">
            <div>
              <label className="text-sm font-cinzel uppercase tracking-widest text-purple-200 block mb-3">
                1. What patterns keep recurring in your life?
              </label>
              <textarea
                value={formData.recurringPatterns}
                onChange={e => setFormData(p => ({...p, recurringPatterns: e.target.value}))}
                placeholder="I constantly find myself having to prove my worth..."
                className="w-full h-32 bg-black/30 text-purple-100 border border-purple-500/20 rounded-lg px-4 py-3 text-base placeholder-purple-400/20 focus:outline-none focus:border-purple-400/50 resize-none"
                style={{ fontFamily: "'Crimson Pro', serif" }}
              />
            </div>
            
            <div>
              <label className="text-sm font-cinzel uppercase tracking-widest text-purple-200 block mb-3">
                2. What do you desire most deeply?
              </label>
              <textarea
                value={formData.deepestDesires}
                onChange={e => setFormData(p => ({...p, deepestDesires: e.target.value}))}
                placeholder="To feel completely safe and held without condition..."
                className="w-full h-32 bg-black/30 text-purple-100 border border-purple-500/20 rounded-lg px-4 py-3 text-base placeholder-purple-400/20 focus:outline-none focus:border-purple-400/50 resize-none"
                style={{ fontFamily: "'Crimson Pro', serif" }}
              />
            </div>

            <div>
              <label className="text-sm font-cinzel uppercase tracking-widest text-purple-200 block mb-3">
                3. What are your greatest fears?
              </label>
              <textarea
                value={formData.greatestFears}
                onChange={e => setFormData(p => ({...p, greatestFears: e.target.value}))}
                placeholder="That I am fundamentally broken or too much..."
                className="w-full h-32 bg-black/30 text-purple-100 border border-purple-500/20 rounded-lg px-4 py-3 text-base placeholder-purple-400/20 focus:outline-none focus:border-purple-400/50 resize-none"
                style={{ fontFamily: "'Crimson Pro', serif" }}
              />
            </div>

            <div>
              <label className="text-sm font-cinzel uppercase tracking-widest text-purple-200 block mb-3">
                4. What do you feel you are meant to do?
              </label>
              <textarea
                value={formData.meantToDo}
                onChange={e => setFormData(p => ({...p, meantToDo: e.target.value}))}
                placeholder="I feel drawn to building spaces for others to heal..."
                className="w-full h-32 bg-black/30 text-purple-100 border border-purple-500/20 rounded-lg px-4 py-3 text-base placeholder-purple-400/20 focus:outline-none focus:border-purple-400/50 resize-none"
                style={{ fontFamily: "'Crimson Pro', serif" }}
              />
            </div>

            <div className="pt-6 border-t border-purple-500/20 flex justify-between items-center">
              <button onClick={() => setView("intro")} className="text-purple-400/60 hover:text-purple-300 font-cinzel text-xs uppercase tracking-widest cursor-pointer">
                Cancel
              </button>
              <button 
                onClick={handleSubmit}
                disabled={!formData.recurringPatterns || !formData.deepestDesires || !formData.greatestFears || !formData.meantToDo || createContract.isPending}
                className="px-8 py-3 rounded-lg font-cinzel text-sm tracking-widest uppercase transition-all disabled:opacity-50 cursor-pointer"
                style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff" }}
              >
                {createContract.isPending ? "Synthesizing..." : "Seal Contract"}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {view === "contract" && currentContract && renderContract(currentContract)}

      {view === "list" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-4xl space-y-8">
          <div className="flex justify-center mb-8">
            <button onClick={() => setView("intro")} className="px-6 py-2 rounded-full text-purple-300/60 border border-purple-500/20 hover:text-purple-200 font-cinzel text-xs uppercase tracking-widest cursor-pointer">
              Return to Oracle
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {contracts.length === 0 ? (
              <p className="text-center text-purple-400/50 italic col-span-full">No contracts found.</p>
            ) : (
              contracts.map(contract => (
                <div 
                  key={contract.id} 
                  onClick={() => { setCurrentContract(contract); setView("contract"); }}
                  className="cosmic-card p-6 rounded-xl border border-purple-500/20 cursor-pointer hover:bg-purple-900/20 transition-colors flex flex-col"
                >
                  <div className="text-xs text-purple-400/50 uppercase tracking-widest font-cinzel mb-4">
                    {contract.createdAt ? new Date(contract.createdAt).toLocaleDateString() : "Timeless"}
                  </div>
                  <h3 className="text-lg font-cinzel text-purple-200 mb-2">Mission</h3>
                  <p className="text-purple-100/90 italic flex-1" style={{ fontFamily: "'Crimson Pro', serif" }}>
                    "{contract.missionStatement.slice(0, 100)}{contract.missionStatement.length > 100 ? "..." : ""}"
                  </p>
                  <div className="mt-4 pt-4 border-t border-purple-500/10 text-right text-xs text-purple-400 uppercase tracking-widest">
                    Read Scroll →
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
