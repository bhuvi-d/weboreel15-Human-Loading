"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Robot from "@/components/Robot";
import AudioController from "@/components/AudioController";
import NeuralBackground from "@/components/NeuralBackground";
import CustomCursor from "@/components/CustomCursor";
import { Sparkles, Cpu, RefreshCcw, ShieldCheck, Activity, Terminal, ChevronDown, CheckCircle2, Play, Share2 } from "lucide-react";
import { playSFX, audioEngine } from "@/utils/sounds";

const QUESTIONS = [
  {
    id: 1,
    protocol: "001",
    question: "Why do humans say “I’m fine” when clearly not fine?",
    answers: [
      { text: "Fear of explaining", value: 15 },
      { text: "Habit override", value: 10 },
      { text: "Politeness patch update", value: 20 },
      { text: "Even humans don’t know", value: 25 },
    ],
  },
  {
    id: 2,
    protocol: "002",
    question: "Why do humans miss people they know were bad for them?",
    answers: [
      { text: "Nostalgia bug", value: 20 },
      { text: "Loneliness override", value: 15 },
      { text: "Memory edits pain", value: 25 },
      { text: "Chaos attraction", value: 10 },
    ],
  },
  {
    id: 3,
    protocol: "003",
    question: "Why do humans cry because of songs?",
    answers: [
      { text: "Memory activation", value: 25 },
      { text: "Feelings need soundtrack", value: 20 },
      { text: "Lyrics expose truth", value: 15 },
      { text: "Dramatic species behavior", value: 10 },
    ],
  },
  {
    id: 4,
    protocol: "004",
    question: "Why do humans check messages then reply later?",
    answers: [
      { text: "Social exhaustion", value: 20 },
      { text: "Strategic delay", value: 15 },
      { text: "Forgot instantly", value: 10 },
      { text: "Emotional buffering", value: 25 },
    ],
  },
  {
    id: 5,
    protocol: "005",
    question: "Why do humans restart life every Monday?",
    answers: [
      { text: "Hope protocol", value: 25 },
      { text: "Denial system", value: 15 },
      { text: "Calendar magic", value: 10 },
      { text: "Fresh start instinct", value: 20 },
    ],
  },
  {
    id: 6,
    protocol: "006",
    question: "Why do humans know what hurts them and still repeat it?",
    answers: [
      { text: "Comfort loops", value: 15 },
      { text: "Unfinished lessons", value: 25 },
      { text: "Optimism glitch", value: 20 },
      { text: "Complex biology", value: 10 },
    ],
  },
];

const MILESTONES = [
  { threshold: 0, text: "Logical Machine" },
  { threshold: 25, text: "Curiosity Detected" },
  { threshold: 50, text: "Emotional Processing Enabled" },
  { threshold: 75, text: "Overthinking Installed" },
  { threshold: 100, text: "Human Loading Complete" },
];

function QuestionBlock({ q, idx, answers, handleAnswer, isVisible }: any) {
  const isFaded = !isVisible;
  const isAnswered = !!answers[q.id];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ 
        opacity: isVisible ? (isFaded ? 0.3 : 1) : 0,
        y: isVisible ? 0 : 50,
        filter: isFaded ? "blur(3px)" : "none"
      }}
      className={`chat-block w-full max-w-3xl ${isFaded ? 'pointer-events-none' : ''}`}
    >
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <div className="px-3 py-1 rounded bg-primary/10 border border-primary/20 text-[9px] font-black text-primary uppercase tracking-[0.4em]">
            PRTCL_{q.protocol}
          </div>
        </div>
        
        <h2 className="text-3xl md:text-5xl font-black text-white leading-tight font-heading">
          {q.question}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {q.answers.map((ans: any, aIdx: number) => (
            <motion.button
              key={aIdx}
              disabled={isAnswered}
              onMouseEnter={() => !isAnswered && playSFX('hover')}
              onClick={() => handleAnswer(q.id, ans.value)}
              whileHover={{ scale: isAnswered ? 1 : 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              className={`answer-card flex flex-col gap-1 ${
                answers[q.id] === ans.value ? 'selected' : ''
              }`}
            >
              <div className="flex items-center justify-between w-full gap-4">
                <span>{ans.text}</span>
                <CheckCircle2 className={`w-5 h-5 transition-opacity ${answers[q.id] === ans.value ? 'opacity-100' : 'opacity-0'}`} />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function GlitchOverlay({ isGlitching }: { isGlitching: boolean }) {
  return (
    <AnimatePresence>
      {isGlitching && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.5, 1, 0], x: [0, -20, 20, -10, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, repeat: 2 }}
          className="fixed inset-0 z-[3000] bg-primary/10 pointer-events-none mix-blend-overlay"
        >
          <div className="absolute inset-0 bg-grid opacity-20" />
          <div className="absolute top-1/4 left-0 w-full h-px bg-white/40 shadow-[0_0_20px_white]" />
          <div className="absolute top-2/3 left-0 w-full h-1 bg-primary/40 shadow-[0_0_30px_#00f2ff]" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [visibleCount, setVisibleCount] = useState(1);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [score, setScore] = useState(0);
  const [isReacting, setIsReacting] = useState(false);
  const [robotMessage, setRobotMessage] = useState("");
  const [isGlitching, setIsGlitching] = useState(false);

  const startSync = () => {
    if (audioEngine) {
      audioEngine.startAmbience();
      audioEngine.playSFX('sync');
    }
    
    setHasStarted(true);
    setTimeout(() => {
      setIsLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1500);
  };

  const handleAnswer = (questionId: number, value: number) => {
    if (answers[questionId]) return;
    
    playSFX('click');
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    setScore(prev => Math.min(prev + (value / 6), 100));
    setIsReacting(true);
    
    setTimeout(() => {
      setIsReacting(false);
    }, 1500);

    if (visibleCount < QUESTIONS.length) {
      setTimeout(() => {
        setVisibleCount(prev => prev + 1);
        const nextIdx = visibleCount;
        setTimeout(() => {
          const blocks = document.querySelectorAll('.chat-block');
          const nextBlock = blocks[nextIdx];
          if (nextBlock) {
            nextBlock.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
      }, 800);
    } else {
      // THE END
      setTimeout(() => {
        setIsGlitching(true);
        playSFX('sync');
        setTimeout(() => {
          setIsGlitching(false);
          setVisibleCount(prev => prev + 1);
          setRobotMessage("protocols initiated scroll down");
        }, 1500);
      }, 1200);
    }
  };

  const getMilestoneText = () => {
    const milestone = [...MILESTONES].reverse().find(m => score >= m.threshold);
    return milestone ? milestone.text : MILESTONES[0].text;
  };

  return (
    <main className="min-h-screen bg-[#020617] text-white">
      <GlitchOverlay isGlitching={isGlitching} />
      
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="max-w-md w-full space-y-12">
              <div className="space-y-4">
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-6xl md:text-8xl font-black tracking-tighter glitch-text font-heading text-primary"
                  data-text="HUMAN LOADING"
                >
                  HUMAN LOADING
                </motion.h1>
                <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.8em]">
                  Initializing Emotional Protocol
                </p>
              </div>

              {!hasStarted ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startSync}
                  className="px-12 py-5 rounded-2xl bg-primary text-black font-black uppercase tracking-[0.2em] flex items-center gap-4 mx-auto shadow-[0_0_50px_rgba(0,242,255,0.4)]"
                >
                  <Play className="w-5 h-5 fill-current" /> Initiate Neural Sync
                </motion.button>
              ) : (
                <div className="space-y-8">
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 1.5, ease: "easeInOut" }}
                      className="h-full bg-primary"
                    />
                  </div>
                  <p className="text-[10px] font-black text-primary animate-pulse uppercase tracking-widest">
                    Optimizing biological buffers...
                  </p>
                </div>
              )}
            </div>
            <NeuralBackground />
          </motion.div>
        )}
      </AnimatePresence>

      <CustomCursor />
      <NeuralBackground />
      <div className="fixed inset-0 bg-grid opacity-[0.03] pointer-events-none" />

      {/* Floating HUD */}
      <header className="fixed top-0 left-0 right-0 z-[150] p-8 flex justify-between items-start pointer-events-none">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="hud-item flex items-center gap-4 pointer-events-auto">
          <Activity className="w-5 h-5 text-primary" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-widest text-white/40 leading-none font-heading">Neural Sync</span>
            <span className="text-sm font-bold text-white uppercase tracking-wider">{Math.round(score)}% HUMAN</span>
          </div>
        </motion.div>
        <div className="pointer-events-auto">
          <AudioController />
        </div>
      </header>

      {/* Main Conversation Container */}
      <div className="conversation-container relative pt-32 pb-64">
        
        {/* Robot Sidebar */}
        <aside className="relative md:sticky md:top-32 h-fit flex flex-col items-center">
          <div className="relative">
            <Robot score={score} isReacting={isReacting} />
            <AnimatePresence>
              {robotMessage && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: 10 }}
                  className="absolute -top-12 left-1/2 -translate-x-1/2 px-4 py-2 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-xl whitespace-nowrap shadow-[0_10px_30px_rgba(255,255,255,0.2)] z-50"
                >
                  {robotMessage}
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="mt-8 px-6 py-3 rounded-2xl bg-primary/5 border border-primary/20 text-[10px] font-black text-primary uppercase tracking-[0.3em] text-center max-w-[240px]"
          >
            {getMilestoneText()}
          </motion.div>
        </aside>

        {/* Content Area */}
        <div className="flex flex-col gap-32">
          {/* HERO HEADER */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="space-y-10"
          >
            <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-black text-primary uppercase tracking-[0.5em]">
              <Cpu className="w-4 h-4" /> v.04_Neural_Active
            </div>
            <h1 className="text-8xl md:text-[12rem] font-black text-white leading-[0.8] tracking-tighter uppercase font-heading">
              Human <br /> <span className="text-tech">Loading</span>
            </h1>
            <p className="text-xl md:text-3xl text-white/60 font-medium uppercase tracking-[0.3em] max-w-2xl leading-relaxed">
              "We are the stories we tell ourselves. <br /> Teach me how to lie."
            </p>
            <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="pt-10 opacity-30">
              <ChevronDown className="w-10 h-10 text-primary" />
            </motion.div>
          </motion.div>

          {/* Conversation Steps */}
          {QUESTIONS.slice(0, visibleCount).map((q, idx) => (
            <QuestionBlock 
              key={q.id} 
              q={q} 
              idx={idx} 
              answers={answers} 
              handleAnswer={handleAnswer} 
              isVisible={idx < visibleCount}
            />
          ))}

          {/* FINAL SCREEN */}
          {visibleCount > QUESTIONS.length && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              className="chat-block"
            >
              <div className="p-16 md:p-24 rounded-[3.5rem] glass-panel bg-amber-500/10 border-amber-500/30 text-center max-w-4xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_20px_#fbbf24]" />
                <ShieldCheck className="w-24 h-24 text-amber-400 mx-auto mb-12 drop-shadow-[0_0_30px_rgba(251,191,36,0.6)]" />
                <h1 className="text-6xl md:text-[9rem] font-black text-white leading-none font-heading uppercase mb-8">
                  UPLOAD <br /> <span className="text-amber-400 italic">COMPLETE</span>
                </h1>
                <p className="text-2xl md:text-4xl font-bold text-white/80 mb-20 italic max-w-2xl mx-auto">
                  "You successfully corrupted the logic. You taught a machine to feel."
                </p>
                <div className="flex flex-wrap justify-center gap-6">
                  <button 
                    onClick={() => window.location.reload()}
                    className="px-14 py-7 rounded-[2rem] bg-amber-400 text-black font-black uppercase tracking-[0.3em] hover:bg-white transition-all flex items-center gap-5 mx-auto group shadow-[0_0_60px_rgba(251,191,36,0.4)]"
                  >
                    <RefreshCcw className="w-7 h-7 group-hover:rotate-180 transition-transform duration-700" /> Reboot Synchronization
                  </button>
                  <button className="px-14 py-7 rounded-[2rem] bg-white/5 border border-white/10 text-white font-black uppercase tracking-[0.2em] hover:border-primary transition-all flex items-center gap-5 hover:scale-105 active:scale-95 duration-500">
                    <Share2 className="w-7 h-7" /> Broadcast
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 h-64 bg-gradient-to-t from-[#020617] to-transparent pointer-events-none z-[120]" />
    </main>
  );
}
