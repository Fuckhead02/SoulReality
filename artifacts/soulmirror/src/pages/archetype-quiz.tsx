import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListArchetypeResults,
  useCreateArchetypeResult,
  getListArchetypeResultsQueryKey
} from "@workspace/api-client-react";
import type { ArchetypeResult } from "@workspace/api-client-react";

type Question = { text: string; options: { text: string; value: string }[] };

const QUIZ_QUESTIONS: Question[] = [
  { text: "When facing a seemingly impossible problem, your first instinct is to...", options: [
    { text: "Look for a creative workaround or invention.", value: "The Creator" },
    { text: "Trust that things will naturally work out.", value: "The Innocent" },
    { text: "Take charge and delegate tasks to solve it efficiently.", value: "The Ruler" },
    { text: "Find the humor in the absurdity of the situation.", value: "The Jester" }
  ]},
  { text: "In a group setting, you are most often the one who...", options: [
    { text: "Makes sure everyone feels included and cared for.", value: "The Caregiver" },
    { text: "Challenges the group's assumptions or breaks the rules.", value: "The Rebel" },
    { text: "Provides deep insights and thoughtful analysis.", value: "The Sage" },
    { text: "Steps up to lead and protect the others.", value: "The Hero" }
  ]},
  { text: "What do you fear most deeply?", options: [
    { text: "Being ordinary or completely forgotten.", value: "The Creator" },
    { text: "Being trapped, restricted, or tied down.", value: "The Explorer" },
    { text: "Being unloved or entirely alone.", value: "The Lover" },
    { text: "Causing unintended harm to others through selfishness.", value: "The Caregiver" }
  ]},
  { text: "Your ideal weekend involves...", options: [
    { text: "Wandering somewhere you've never been before.", value: "The Explorer" },
    { text: "Reading, studying, or falling down a research rabbit hole.", value: "The Sage" },
    { text: "A deep, intimate connection with someone special.", value: "The Lover" },
    { text: "Gathering people together for a wild, chaotic party.", value: "The Jester" }
  ]},
  { text: "When a system is fundamentally broken, you believe you should...", options: [
    { text: "Tear it down completely and start from scratch.", value: "The Rebel" },
    { text: "Restructure and organize it into something stable.", value: "The Ruler" },
    { text: "Use mysterious or unconventional methods to transform it.", value: "The Magician" },
    { text: "Survive it by banding together with fellow outsiders.", value: "The Orphan" }
  ]},
  { text: "If you were a character in a myth, your primary weapon would be...", options: [
    { text: "A sword of courage and valor.", value: "The Hero" },
    { text: "A staff that alters reality itself.", value: "The Magician" },
    { text: "A shield to protect the vulnerable.", value: "The Caregiver" },
    { text: "A book containing ancient truths.", value: "The Sage" }
  ]},
  { text: "You feel most alive when you are...", options: [
    { text: "Building something beautiful that didn't exist before.", value: "The Creator" },
    { text: "Experiencing profound beauty, passion, or sensual joy.", value: "The Lover" },
    { text: "Discovering a new truth or cracking a complex code.", value: "The Sage" },
    { text: "Making people laugh so hard they forget their troubles.", value: "The Jester" }
  ]},
  { text: "What gives you a sense of belonging?", options: [
    { text: "Finding others who share your raw, unvarnished reality.", value: "The Orphan" },
    { text: "Being the pillar that your community rests upon.", value: "The Ruler" },
    { text: "A quiet, idyllic environment where everything is pure.", value: "The Innocent" },
    { text: "Being part of a crusade against the status quo.", value: "The Rebel" }
  ]},
  { text: "When someone hurts you, your reaction is to...", options: [
    { text: "Transform the pain into a catalyst for profound personal change.", value: "The Magician" },
    { text: "Rise above and prove your strength and resilience.", value: "The Hero" },
    { text: "Channel the emotion into an intense creative project.", value: "The Creator" },
    { text: "Forgive quickly, believing in their underlying goodness.", value: "The Innocent" }
  ]},
  { text: "Success to you means...", options: [
    { text: "Absolute freedom to roam the physical or mental world.", value: "The Explorer" },
    { text: "Control, prosperity, and a lasting legacy.", value: "The Ruler" },
    { text: "Mastery of the hidden laws of the universe.", value: "The Magician" },
    { text: "Radical independence from societal expectations.", value: "The Rebel" }
  ]},
  { text: "You tend to connect with people by...", options: [
    { text: "Sharing vulnerabilities and the struggle of daily life.", value: "The Orphan" },
    { text: "Offering them a shoulder to cry on and practical help.", value: "The Caregiver" },
    { text: "Poking fun at the serious things to lighten the mood.", value: "The Jester" },
    { text: "Showing them devotion and making them feel beautiful.", value: "The Lover" }
  ]},
  { text: "Your ultimate goal in life is to...", options: [
    { text: "Leave a mark on the world through a masterpiece.", value: "The Creator" },
    { text: "Understand the fundamental truth of existence.", value: "The Sage" },
    { text: "Overcome great obstacles to prove your worth.", value: "The Hero" },
    { text: "Experience the world in all its raw, unfiltered glory.", value: "The Explorer" }
  ]},
  { text: "When faced with an unjust authority, you...", options: [
    { text: "Mock them openly to strip away their power.", value: "The Jester" },
    { text: "Fight them head-on, rallying others to the cause.", value: "The Hero" },
    { text: "Subvert them quietly by refusing to play by their rules.", value: "The Rebel" },
    { text: "Use your intellect to outsmart and outmaneuver them.", value: "The Sage" }
  ]},
  { text: "You feel most out of place when...", "options": [
    { text: "People are being cynical, cruel, or overly complicated.", value: "The Innocent" },
    { text: "There is chaos, disorder, and lack of clear leadership.", value: "The Ruler" },
    { text: "You are forced to stay in one location for too long.", value: "The Explorer" },
    { text: "Everything is superficial and lacks magical spark.", value: "The Magician" }
  ]},
  { text: "A perfect relationship must include...", options: [
    { text: "Unconditional support and nurturing from both sides.", value: "The Caregiver" },
    { text: "Deep, consuming passion and emotional merging.", value: "The Lover" },
    { text: "Shared independence and mutual respect for space.", value: "The Explorer" },
    { text: "A sense of being in the trenches together against the world.", value: "The Orphan" }
  ]},
  { text: "You process grief or loss by...", options: [
    { text: "Accepting it as a profound alchemical transformation.", value: "The Magician" },
    { text: "Throwing yourself into organizing affairs and managing details.", value: "The Ruler" },
    { text: "Creating art, music, or writing to externalize it.", value: "The Creator" },
    { text: "Seeking the deeper philosophical meaning behind it.", value: "The Sage" }
  ]},
  { text: "What makes a life well-lived?", options: [
    { text: "Remaining untainted and finding joy in simple things.", value: "The Innocent" },
    { text: "Destroying what doesn't work so new things can grow.", value: "The Rebel" },
    { text: "Experiencing maximum pleasure and not taking it seriously.", value: "The Jester" },
    { text: "Dedicating yourself fully to the people you love.", value: "The Lover" }
  ]},
  { text: "When you reflect on humanity, you feel...", options: [
    { text: "We are all fundamentally connected through struggle.", value: "The Orphan" },
    { text: "We need strong, competent guides to keep us safe.", value: "The Ruler" },
    { text: "We are capable of shifting reality through intention.", value: "The Magician" },
    { text: "We must continuously push boundaries and discover.", value: "The Explorer" }
  ]},
  { text: "Your secret superpower is...", options: [
    { text: "Courage when everyone else is terrified.", value: "The Hero" },
    { text: "Seeing the truth that others are too scared to see.", value: "The Sage" },
    { text: "Making people feel utterly loved and seen.", value: "The Lover" },
    { text: "Anticipating people's needs before they ask.", value: "The Caregiver" }
  ]},
  { text: "At the end of your journey, you hope to be remembered as...", options: [
    { text: "The one who revolutionized and reinvented the world.", value: "The Creator" },
    { text: "The one who never lost their inner light and joy.", value: "The Innocent" },
    { text: "The one who broke the chains and freed others.", value: "The Rebel" },
    { text: "The one who brought laughter to the darkest places.", value: "The Jester" }
  ]}
];

export default function ArchetypeQuizPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: results = [] } = useListArchetypeResults();
  const createResult = useCreateArchetypeResult({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getListArchetypeResultsQueryKey() });
        setCurrentResult(data);
        setView("result");
      }
    }
  });

  const [view, setView] = useState<"intro" | "quiz" | "result" | "history">("intro");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentResult, setCurrentResult] = useState<ArchetypeResult | null>(null);

  const handleAnswer = (val: string) => {
    const newAnswers = [...answers, val];
    setAnswers(newAnswers);
    if (currentQ < QUIZ_QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      createResult.mutate({ data: { answers: newAnswers } });
    }
  };

  const startQuiz = () => {
    setAnswers([]);
    setCurrentQ(0);
    setView("quiz");
  };

  const renderResult = (result: ArchetypeResult) => {
    let topArchetypes: string[] = [];
    try {
      topArchetypes = JSON.parse(result.topArchetypes);
    } catch {
      topArchetypes = [];
    }

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-4xl space-y-10 pb-12">
        <div className="text-center">
          <h2 className="text-3xl font-cinzel text-purple-200 mb-2 text-glow" style={{ fontFamily: "'Cinzel', serif" }}>
            Your Archetypal Triad
          </h2>
          <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
            The dominant forces shaping your psyche.
          </p>
        </div>

        <div className="flex flex-col md:flex-row justify-center gap-6">
          {topArchetypes.map((arch, i) => (
            <motion.div 
              key={i}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.2 }}
              className="cosmic-card flex-1 p-6 rounded-xl text-center border border-purple-400/30 bg-gradient-to-b from-purple-900/40 to-black/40 flex flex-col items-center justify-center min-h-[220px]"
            >
              <div className="text-sm uppercase tracking-widest text-purple-400/60 mb-4 font-cinzel">
                {i === 0 ? "Dominant Core" : i === 1 ? "Secondary Influence" : "Hidden Shadow"}
              </div>
              <div className="text-2xl md:text-3xl font-cinzel text-purple-100" style={{ fontFamily: "'Cinzel Decorative', serif" }}>
                {arch}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="cosmic-card p-8 rounded-xl border border-purple-500/20">
          <h3 className="text-xl font-cinzel text-purple-200 mb-6 text-center">The Narrative</h3>
          <div className="text-purple-100/90 leading-relaxed whitespace-pre-wrap text-lg" style={{ fontFamily: "'Crimson Pro', serif" }}>
            {result.profile}
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <button onClick={() => setView("intro")} className="px-8 py-3 rounded-full text-purple-300/60 border border-purple-500/20 hover:text-purple-200 font-cinzel text-sm uppercase tracking-widest transition-colors cursor-pointer">
            Return
          </button>
          <button onClick={() => setView("history")} className="px-8 py-3 rounded-full text-purple-100 bg-purple-900/40 border border-purple-500/40 hover:bg-purple-800/40 font-cinzel text-sm uppercase tracking-widest transition-colors cursor-pointer">
            View Archive
          </button>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-4 py-8 overflow-y-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 w-full max-w-4xl">
        <button onClick={() => setLocation("/")} className="text-purple-400/50 hover:text-purple-300 text-sm mb-4 block mx-auto transition-colors cursor-pointer">
          ← Return
        </button>
        <div className="text-4xl mb-3 text-glow-gold">🎭</div>
        <h1 className="text-4xl md:text-5xl font-cinzel text-purple-200 mb-2" style={{ fontFamily: "'Cinzel Decorative', serif" }}>
          The Archetype Quiz
        </h1>
        <p className="text-purple-300/60 italic" style={{ fontFamily: "'Crimson Pro', serif" }}>
          Discover the ancient roles playing out through you.
        </p>
      </motion.div>

      {view === "intro" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl text-center space-y-8 mt-12">
          <p className="text-lg text-purple-200/80 leading-relaxed" style={{ fontFamily: "'Crimson Pro', serif" }}>
            According to Carl Jung, the human collective unconscious is populated by archetypes—universal, mythic characters that reside within us all. 
            By answering these 20 intuitive questions, you will reveal the triad of archetypes currently dominant in your psyche.
          </p>
          
          <div className="flex flex-col gap-4 items-center pt-8">
            <button 
              onClick={startQuiz}
              className="px-10 py-4 rounded-xl font-cinzel text-sm tracking-widest uppercase transition-all cursor-pointer w-full max-w-sm"
              style={{ background: "linear-gradient(135deg, #6d28d9, #4c1d95)", color: "#e9d5ff", fontFamily: "'Cinzel', serif" }}
            >
              ✦ Begin the Inquiry
            </button>
            
            {results.length > 0 && (
              <button 
                onClick={() => setView("history")}
                className="px-8 py-3 rounded-lg text-purple-300/60 border border-purple-500/20 hover:text-purple-200 hover:bg-purple-900/20 font-cinzel text-xs uppercase tracking-widest transition-colors cursor-pointer w-full max-w-sm"
              >
                View Past Results ({results.length})
              </button>
            )}
          </div>
        </motion.div>
      )}

      {view === "quiz" && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} key={currentQ} className="w-full max-w-2xl mt-4">
          <div className="mb-8 flex items-center justify-between">
            <span className="text-xs text-purple-400/50 uppercase tracking-widest font-cinzel">Inquiry {currentQ + 1} of 20</span>
            <div className="w-1/2 h-1 bg-purple-900/30 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-purple-500"
                initial={{ width: `${(currentQ / 20) * 100}%` }}
                animate={{ width: `${((currentQ + 1) / 20) * 100}%` }}
              />
            </div>
          </div>
          
          <div className="cosmic-card p-8 md:p-12 rounded-2xl">
            <h2 className="text-2xl md:text-3xl text-purple-100 mb-10 text-center leading-relaxed" style={{ fontFamily: "'Crimson Pro', serif" }}>
              {QUIZ_QUESTIONS[currentQ].text}
            </h2>
            
            <div className="space-y-4">
              {QUIZ_QUESTIONS[currentQ].options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(opt.value)}
                  className="w-full text-left p-5 rounded-xl border border-purple-500/20 hover:border-purple-400/60 hover:bg-purple-800/20 text-purple-200/90 transition-all cursor-pointer group"
                  style={{ fontFamily: "'Crimson Pro', serif", fontSize: "1.1rem" }}
                >
                  <span className="text-purple-500/40 group-hover:text-purple-400 mr-4 font-cinzel">{String.fromCharCode(65 + i)}.</span>
                  {opt.text}
                </button>
              ))}
            </div>
          </div>
          
          {createResult.isPending && (
            <div className="text-center mt-8 text-purple-300/60 font-cinzel animate-pulse">
              Consulting the collective unconscious...
            </div>
          )}
        </motion.div>
      )}

      {view === "result" && currentResult && renderResult(currentResult)}

      {view === "history" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-4xl space-y-8">
          <h2 className="text-2xl font-cinzel text-purple-200 text-center mb-6" style={{ fontFamily: "'Cinzel', serif" }}>
            The Archive of the Self
          </h2>
          
          <div className="space-y-6">
            {results.length === 0 ? (
              <p className="text-center text-purple-400/50 italic">No past inquiries found.</p>
            ) : (
              results.map(res => {
                let tops: string[] = [];
                try { tops = JSON.parse(res.topArchetypes); } catch {}
                
                return (
                  <div key={res.id} className="cosmic-card p-6 rounded-xl border border-purple-500/20">
                    <div className="flex justify-between items-center mb-4 border-b border-purple-500/10 pb-4">
                      <div className="text-sm text-purple-400/60 uppercase tracking-widest font-cinzel">
                        {res.createdAt ? new Date(res.createdAt).toLocaleDateString() : "Unknown Date"}
                      </div>
                      <button 
                        onClick={() => { setCurrentResult(res); setView("result"); }}
                        className="text-xs text-purple-300 hover:text-purple-100 uppercase tracking-widest cursor-pointer"
                      >
                        View Full Profile →
                      </button>
                    </div>
                    <div className="flex gap-4 items-center">
                      <span className="text-sm text-purple-300/50 uppercase tracking-widest w-24">Triad:</span>
                      <span className="text-lg font-cinzel text-purple-200">{tops.join(" · ")}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex justify-center mt-12">
            <button onClick={() => setView("intro")} className="px-8 py-3 rounded-full text-purple-300/60 border border-purple-500/20 hover:text-purple-200 font-cinzel text-sm uppercase tracking-widest cursor-pointer">
              Return
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
