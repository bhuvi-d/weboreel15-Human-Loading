"use client";

import { useState, useEffect } from "react";
import { Volume2, VolumeX, Music, Waves } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { audioEngine } from "@/utils/sounds";

export default function AudioController() {
  const [isMuted, setIsMuted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if (audioEngine) {
      audioEngine.setVolume(newMuted ? 0 : 0.3);
    }
  };

  return (
    <div 
      className="relative flex items-center gap-4"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xl"
          >
            <div className="flex items-center gap-2">
              <Waves className="w-3 h-3 text-primary animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-widest text-primary">Neural Ambience On</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={toggleMute}
        className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-primary/10 hover:border-primary transition-all group relative overflow-hidden"
      >
        <motion.div
          className="absolute inset-0 bg-primary/5"
          animate={{
            scale: isMuted ? 1 : [1, 1.2, 1],
            opacity: isMuted ? 0 : [0, 1, 0]
          }}
          transition={{ repeat: Infinity, duration: 2 }}
        />
        {isMuted ? (
          <VolumeX className="w-5 h-5 text-white/40" />
        ) : (
          <Volume2 className="w-5 h-5 text-primary" />
        )}
      </button>
    </div>
  );
}
