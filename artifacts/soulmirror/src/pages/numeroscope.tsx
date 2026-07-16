import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateNumerologyReport,
  useListNumerologyReports,
  getListNumerologyReportsQueryKey,
} from "@workspace/api-client-react";
import type { NumerologyReport } from "@workspace/api-client-react";

const NUMBER_MEANINGS: Record<number, string> = {
  1: "The Independent Leader",
  2: "The Peacemaker",
  3: "The Creative Communicator",
  4: "The Dedicated Builder",
  5: "The Freedom Seeker",
  6: "The Nurturing Healer",
  7: "The Seeker of Truth",
  8: "The Powerhouse",
  9: "The Humanitarian",
  11: "The Intuitive Illuminator",
  22: "The Master Builder",
  33: "The Master Teacher",
};

export default function NumeroscopePage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const { data: reports = [], isLoading: isLoadingReports } = useListNumerologyReports();

  const { mutate: createReport, isPending: isCreating } = useCreateNumerologyReport({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getListNumerologyReportsQueryKey() });
        setExpandedId(data.id);
        setName("");
        setBirthDate("");
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !birthDate) return;
    createReport({ data: { name, birthDate } });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-4 py-8 overflow-y-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 w-full max-w-3xl">
        <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">
          ← Return
        </button>
        <div className="text-4xl mb-3 text-glow-gold">✺</div>
        <h1 className="text-4xl md:text-5xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>
          The Numeroscope
        </h1>
        <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
          Decode the sacred geometry of your name and birth.
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-xl mb-12">
        <form onSubmit={handleSubmit} className="cosmic-card rounded-xl p-6 space-y-6">
          <div>
            <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-2">Full Birth Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-transparent text-purple-100 border border-purple-500/20 rounded-lg px-4 py-3 text-sm placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50"
              placeholder="e.g., Ada Lovelace"
            />
          </div>
          <div>
            <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-2">Date of Birth</label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              required
              className="w-full bg-transparent text-purple-100 border border-purple-500/20 rounded-lg px-4 py-3 text-sm placeholder-purple-400/30 focus:outline-none focus:border-purple-400/50"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={!name || !birthDate || isCreating}
            className="w-full py-4 rounded-xl font-cinzel text-sm tracking-widest uppercase cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}
          >
            {isCreating ? "Calculating Patterns..." : "✦ Cast Numeroscope"}
          </motion.button>
        </form>
      </motion.div>

      {reports.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-4xl space-y-8">
          <h2 className="text-2xl font-cinzel text-purple-200 text-center mb-6" style={{ fontFamily: "'Cinzel', serif" }}>
            Divination Archive
          </h2>
          {reports.map((report) => {
            const isExpanded = expandedId === report.id;
            return (
              <div key={report.id} className="cosmic-card rounded-xl p-6 transition-all duration-300">
                <div 
                  className="flex flex-col sm:flex-row justify-between items-start sm:items-center cursor-pointer group"
                  onClick={() => setExpandedId(isExpanded ? null : report.id)}
                >
                  <div>
                    <h3 className="text-xl text-purple-100 font-cinzel" style={{ fontFamily: "'Cinzel', serif" }}>{report.name}</h3>
                    <p className="text-sm text-purple-400/60 font-mono tracking-widest mt-1">{report.birthDate}</p>
                  </div>
                  <div className="mt-4 sm:mt-0 flex gap-4 text-center">
                    <div>
                      <div className="text-xs text-purple-400/50 uppercase tracking-widest mb-1">Life Path</div>
                      <div className="text-2xl font-bold text-yellow-400/90">{report.lifePathNumber}</div>
                    </div>
                    <div>
                      <div className="text-xs text-purple-400/50 uppercase tracking-widest mb-1">Destiny</div>
                      <div className="text-2xl font-bold text-purple-300">{report.destinyNumber}</div>
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-8 pb-4">
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
                          <NumberCard title="Life Path" num={report.lifePathNumber} />
                          <NumberCard title="Destiny" num={report.destinyNumber} />
                          <NumberCard title="Soul Urge" num={report.soulUrgeNumber} />
                          <NumberCard title="Personality" num={report.personalityNumber} />
                          <NumberCard title="Personal Year" num={report.personalYearNumber} />
                        </div>
                        
                        <div className="border-t border-purple-500/20 pt-6">
                          <p className="text-xs text-purple-400/50 uppercase tracking-widest mb-4">Synthesis Narrative</p>
                          <p className="text-sm md:text-base text-purple-100/90 leading-relaxed whitespace-pre-wrap" style={{ fontFamily: "'Crimson Pro', serif" }}>
                            {report.narrative}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

function NumberCard({ title, num }: { title: string; num: number }) {
  const meaning = NUMBER_MEANINGS[num] || "The Enigma";
  return (
    <div className="bg-black/20 border border-purple-500/10 rounded-lg p-3 text-center flex flex-col h-full justify-between">
      <div className="text-[10px] text-purple-400/50 uppercase tracking-widest mb-2">{title}</div>
      <div className="text-3xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel', serif" }}>{num}</div>
      <div className="text-[10px] text-purple-300/70 italic leading-tight" style={{ fontFamily: "'Crimson Pro', serif" }}>
        {meaning}
      </div>
    </div>
  );
}
