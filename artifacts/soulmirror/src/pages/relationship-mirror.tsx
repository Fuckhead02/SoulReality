import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListRelationshipProfiles,
  useCreateRelationshipProfile,
  useSaveAttachmentQuiz,
  useListRelationshipAnalyses,
  useCreateRelationshipAnalysis,
  getListRelationshipProfilesQueryKey,
  getListRelationshipAnalysesQueryKey
} from "@workspace/api-client-react";
import type { RelationshipProfile, RelationshipAnalysis } from "@workspace/api-client-react";

const QUIZ_STATEMENTS = [
  "I find it easy to get close to others.",
  "I worry that partners don't really love me.",
  "I prefer not to depend on others.",
  "I get uncomfortable when someone gets too emotionally close.",
  "I worry about being abandoned.",
  "I'm comfortable sharing my feelings with people I trust.",
  "I often wonder if my partner truly cares about me.",
  "I'd rather handle problems on my own than ask for help.",
  "I feel secure in my close relationships.",
  "I sometimes push people away when I'm afraid of getting hurt."
];

export default function RelationshipMirrorPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: profiles = [] } = useListRelationshipProfiles();
  const { data: analyses = [] } = useListRelationshipAnalyses();

  const createProfile = useCreateRelationshipProfile({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListRelationshipProfilesQueryKey() })
    }
  });

  const saveQuiz = useSaveAttachmentQuiz({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListRelationshipProfilesQueryKey() })
    }
  });

  const createAnalysis = useCreateRelationshipAnalysis({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getListRelationshipAnalysesQueryKey() });
        setView("analysis");
        setCurrentAnalysis(data);
      }
    }
  });

  const [view, setView] = useState<"home" | "create_profile" | "quiz" | "analysis">("home");
  const [profileA, setProfileA] = useState<RelationshipProfile | null>(null);
  const [profileB, setProfileB] = useState<RelationshipProfile | null>(null);
  const [activeSlot, setActiveSlot] = useState<"A" | "B" | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<number[]>(Array(10).fill(3));
  const [currentAnalysis, setCurrentAnalysis] = useState<RelationshipAnalysis | null>(null);

  const [newProfileData, setNewProfileData] = useState({
    name: "",
    birthDate: "",
    relationshipType: "Romantic Partner"
  });

  const handleCreateProfile = () => {
    createProfile.mutate(
      { data: newProfileData },
      {
        onSuccess: (p) => {
          if (activeSlot === "A") setProfileA(p);
          else if (activeSlot === "B") setProfileB(p);
          setView("home");
          setNewProfileData({ name: "", birthDate: "", relationshipType: "Romantic Partner" });
        }
      }
    );
  };

  const submitQuiz = () => {
    const profileId = activeSlot === "A" ? profileA?.id : profileB?.id;
    if (!profileId) return;
    saveQuiz.mutate(
      { id: profileId, data: { answers: quizAnswers } },
      {
        onSuccess: (p) => {
          if (activeSlot === "A") setProfileA(p);
          else if (activeSlot === "B") setProfileB(p);
          setView("home");
        }
      }
    );
  };

  const synthesize = () => {
    if (!profileA || !profileB) return;
    createAnalysis.mutate({ data: { profileAId: profileA.id, profileBId: profileB.id } });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-4 py-8 overflow-y-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 w-full max-w-4xl">
        <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors">
          ← Return
        </button>
        <div className="text-4xl mb-3 text-glow">⚒</div>
        <h1 className="text-4xl md:text-5xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>
          The Relationship Mirror
        </h1>
        <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
          See the invisible threads binding two souls.
        </p>
      </motion.div>

      {view === "home" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-3xl space-y-12">
          
          <div className="flex flex-col md:flex-row gap-6">
            <ProfileSlot 
              label="Soul I" 
              profile={profileA} 
              onSelect={(p) => setProfileA(p)} 
              onCreate={() => { setActiveSlot("A"); setView("create_profile"); }}
              onQuiz={() => { setActiveSlot("A"); setQuizAnswers(Array(10).fill(3)); setView("quiz"); }}
              profiles={profiles}
              onClear={() => setProfileA(null)}
            />
            <ProfileSlot 
              label="Soul II" 
              profile={profileB} 
              onSelect={(p) => setProfileB(p)} 
              onCreate={() => { setActiveSlot("B"); setView("create_profile"); }}
              onQuiz={() => { setActiveSlot("B"); setQuizAnswers(Array(10).fill(3)); setView("quiz"); }}
              profiles={profiles}
              onClear={() => setProfileB(null)}
            />
          </div>

          <div className="flex justify-center">
            <button 
              onClick={synthesize}
              disabled={!profileA || !profileB || createAnalysis.isPending}
              className="px-10 py-4 rounded-xl font-cinzel text-sm tracking-widest uppercase transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}
            >
              {createAnalysis.isPending ? "Synthesizing..." : "✦ Synthesize Alignment"}
            </button>
          </div>

          {analyses.length > 0 && (
            <div className="pt-10 border-t border-purple-500/20">
              <h2 className="text-2xl font-cinzel text-purple-200 text-center mb-6" style={{ fontFamily: "'Cinzel', serif" }}>
                Archive of Alignments
              </h2>
              <div className="space-y-4">
                {analyses.map(analysis => {
                  const pA = profiles.find(p => p.id === analysis.profileAId);
                  const pB = profiles.find(p => p.id === analysis.profileBId);
                  return (
                    <div key={analysis.id} className="cosmic-card p-5 rounded-xl cursor-pointer hover:bg-purple-900/20 transition-colors" onClick={() => {
                      setCurrentAnalysis(analysis);
                      setView("analysis");
                    }}>
                      <div className="text-center font-cinzel text-lg text-purple-200 mb-2">
                        {pA?.name || "Unknown"} <span className="text-purple-400/50 mx-2">⚒</span> {pB?.name || "Unknown"}
                      </div>
                      <p className="text-sm text-purple-300/60 text-center" style={{ fontFamily: "'Crimson Pro', serif" }}>
                        {analysis.synastryNotes.slice(0, 100)}...
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {view === "create_profile" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-md cosmic-card p-8 rounded-xl space-y-6">
          <h2 className="text-2xl font-cinzel text-purple-200 text-center" style={{ fontFamily: "'Cinzel', serif" }}>
            Summon a Profile
          </h2>
          <div>
            <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-2">Name</label>
            <input 
              type="text" 
              value={newProfileData.name} 
              onChange={e => setNewProfileData(prev => ({...prev, name: e.target.value}))}
              className="w-full bg-transparent text-purple-100 border border-purple-500/20 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-purple-400/50" 
            />
          </div>
          <div>
            <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-2">Birth Date</label>
            <input 
              type="date" 
              value={newProfileData.birthDate} 
              onChange={e => setNewProfileData(prev => ({...prev, birthDate: e.target.value}))}
              className="w-full bg-transparent text-purple-100 border border-purple-500/20 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-purple-400/50" 
            />
          </div>
          <div>
            <label className="text-xs tracking-widest uppercase text-purple-300/60 block mb-2">Relationship Type</label>
            <select 
              value={newProfileData.relationshipType} 
              onChange={e => setNewProfileData(prev => ({...prev, relationshipType: e.target.value}))}
              className="w-full bg-black/50 text-purple-100 border border-purple-500/20 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-purple-400/50 [&>option]:bg-purple-950"
            >
              <option value="Romantic Partner">Romantic Partner</option>
              <option value="Friend">Friend</option>
              <option value="Family">Family</option>
              <option value="Coworker">Coworker</option>
            </select>
          </div>
          <div className="flex gap-4 pt-4">
            <button onClick={() => setView("home")} className="flex-1 py-3 rounded-lg text-purple-300/60 border border-purple-500/20 hover:text-purple-200 cursor-pointer">
              Cancel
            </button>
            <button onClick={handleCreateProfile} disabled={!newProfileData.name || !newProfileData.birthDate || createProfile.isPending} className="flex-1 py-3 rounded-lg text-purple-100 bg-purple-700/40 hover:bg-purple-600/40 disabled:opacity-50 cursor-pointer transition-colors">
              {createProfile.isPending ? "Creating..." : "Create"}
            </button>
          </div>
        </motion.div>
      )}

      {view === "quiz" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl space-y-6 pb-12">
          <h2 className="text-2xl font-cinzel text-purple-200 text-center mb-2" style={{ fontFamily: "'Cinzel', serif" }}>
            Attachment Resonance
          </h2>
          <p className="text-purple-300/60 italic text-center mb-8" style={{ fontFamily: "'Crimson Pro', serif" }}>
            Answer these 10 reflections to uncover the emotional gravity of {activeSlot === "A" ? profileA?.name : profileB?.name}.
          </p>
          
          <div className="space-y-6">
            {QUIZ_STATEMENTS.map((stmt, idx) => (
              <div key={idx} className="cosmic-card p-6 rounded-xl">
                <p className="text-purple-100 mb-6 text-center text-lg" style={{ fontFamily: "'Crimson Pro', serif" }}>{stmt}</p>
                <div className="flex justify-between items-center gap-2 max-w-md mx-auto">
                  <span className="text-xs text-purple-400/50 uppercase tracking-widest text-center w-16">Strongly Disagree</span>
                  <div className="flex gap-3">
                    {[1, 2, 3, 4, 5].map(val => (
                      <button 
                        key={val}
                        onClick={() => setQuizAnswers(prev => { const n = [...prev]; n[idx] = val; return n; })}
                        className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${quizAnswers[idx] === val ? "border-purple-400 bg-purple-500/30 text-purple-100 scale-110" : "border-purple-500/20 text-purple-300/30 hover:border-purple-400/50"}`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-purple-400/50 uppercase tracking-widest text-center w-16">Strongly Agree</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4 justify-center pt-8">
            <button onClick={() => setView("home")} className="px-8 py-3 rounded-full text-purple-300/60 border border-purple-500/20 hover:text-purple-200 font-cinzel text-sm uppercase tracking-widest cursor-pointer">
              Return
            </button>
            <button onClick={submitQuiz} disabled={saveQuiz.isPending} className="px-10 py-3 rounded-full text-purple-100 bg-purple-700/40 hover:bg-purple-600/40 font-cinzel text-sm uppercase tracking-widest border border-purple-500/40 disabled:opacity-50 cursor-pointer transition-colors">
              {saveQuiz.isPending ? "Revealing..." : "Reveal Style"}
            </button>
          </div>
        </motion.div>
      )}

      {view === "analysis" && currentAnalysis && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-3xl space-y-8 pb-12">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-cinzel text-purple-200 mb-4 text-glow" style={{ fontFamily: "'Cinzel', serif" }}>
              The Alignment
            </h2>
            <p className="text-lg text-purple-300/80 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
              {currentAnalysis.synastryNotes}
            </p>
          </div>

          <div className="cosmic-card p-8 rounded-xl">
            <div className="text-purple-100/90 leading-relaxed whitespace-pre-wrap text-lg" style={{ fontFamily: "'Crimson Pro', serif" }}>
              {currentAnalysis.analysis}
            </div>
          </div>

          <div className="flex justify-center">
            <button onClick={() => setView("home")} className="px-8 py-3 rounded-full text-purple-300/60 border border-purple-500/20 hover:text-purple-200 font-cinzel text-sm uppercase tracking-widest transition-colors cursor-pointer">
              Return to Mirror
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function ProfileSlot({ 
  label, 
  profile, 
  onSelect, 
  onCreate, 
  onQuiz, 
  profiles,
  onClear
}: { 
  label: string; 
  profile: RelationshipProfile | null; 
  onSelect: (p: RelationshipProfile) => void;
  onCreate: () => void;
  onQuiz: () => void;
  profiles: RelationshipProfile[];
  onClear: () => void;
}) {
  return (
    <div className="flex-1 cosmic-card p-6 rounded-xl flex flex-col min-h-[300px]">
      <h3 className="text-sm font-cinzel uppercase tracking-widest text-purple-300/50 mb-4 text-center">{label}</h3>
      
      {profile ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-4">
          <div className="text-2xl font-cinzel text-purple-100 text-glow" style={{ fontFamily: "'Cinzel', serif" }}>{profile.name}</div>
          <div className="text-sm text-purple-300/60 uppercase tracking-widest">{profile.relationshipType}</div>
          
          <div className="pt-4 pb-2">
            {profile.attachmentStyle ? (
              <div className="px-4 py-2 rounded-xl border border-purple-500/30 bg-purple-900/20 text-center">
                <span className="text-[10px] uppercase tracking-widest text-purple-400/60 block mb-1">Attachment Resonance</span>
                <span className="text-purple-200" style={{ fontFamily: "'Crimson Pro', serif" }}>{profile.attachmentStyle}</span>
              </div>
            ) : (
              <button onClick={onQuiz} className="px-4 py-2 rounded-full border border-purple-500/50 text-purple-200 text-sm hover:bg-purple-900/30 transition-colors cursor-pointer">
                ✦ Uncover Attachment Style
              </button>
            )}
          </div>
          
          <button onClick={onClear} className="text-xs text-purple-400/40 hover:text-red-400 uppercase tracking-widest mt-auto transition-colors cursor-pointer">
            Clear Slot
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center space-y-6">
          <select 
            className="w-full bg-black/40 text-purple-200 border border-purple-500/20 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-400/50 cursor-pointer [&>option]:bg-purple-950"
            onChange={(e) => {
              const p = profiles.find(x => x.id.toString() === e.target.value);
              if (p) onSelect(p);
            }}
            value=""
          >
            <option value="" disabled>Select a known soul...</option>
            {profiles.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.relationshipType})</option>
            ))}
          </select>
          
          <div className="text-center text-xs text-purple-400/40 uppercase tracking-widest">— OR —</div>
          
          <button onClick={onCreate} className="w-full py-3 rounded-lg border border-purple-500/30 text-purple-200 hover:bg-purple-900/30 transition-colors cursor-pointer">
            Summon New Profile
          </button>
        </div>
      )}
    </div>
  );
}
