"use client";

import { motion, AnimatePresence } from "framer-motion";

interface RobotProps {
  score: number;
  isReacting?: boolean;
}

export default function Robot({ score = 0, isReacting = false }: RobotProps) {
  // Clamp stage to ensure it's always valid
  const stage = Math.max(0, Math.min(Math.floor(score / 20), 4));
  
  const colors = [
    { primary: "#22d3ee", secondary: "#0066ff" },
    { primary: "#818cf8", secondary: "#7000ff" },
    { primary: "#c084fc", secondary: "#ff00d0" },
    { primary: "#fbbf24", secondary: "#ff7700" },
    { primary: "#fcd34d", secondary: "#fbbf24" }, 
  ];

  const currentColors = colors[stage] || colors[0];

  return (
    <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
      {/* Background Glow */}
      <motion.div 
        className="absolute inset-0 blur-[60px] rounded-full pointer-events-none"
        animate={{
          backgroundColor: currentColors.primary,
          opacity: isReacting ? [0.2, 0.4, 0.2] : [0.1, 0.15, 0.1]
        }}
        transition={{ duration: isReacting ? 0.5 : 4, repeat: isReacting ? 0 : Infinity }}
      />

      <motion.svg
        viewBox="0 0 200 200"
        className="w-full h-full relative z-10"
        animate={{ 
          rotate: isReacting ? [0, -5, 5, 0] : [0, 2, -2, 0],
          y: isReacting ? [0, -5, 0] : [0, -4, 0]
        }}
        transition={{ 
          rotate: { repeat: Infinity, duration: isReacting ? 0.5 : 5, ease: "easeInOut" },
          y: { repeat: Infinity, duration: isReacting ? 0.5 : 6, ease: "easeInOut" }
        }}
      >
        <defs>
          <linearGradient id="robotGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={currentColors.primary} stopOpacity="0.4" />
            <stop offset="100%" stopColor={currentColors.secondary} stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Neck */}
        <path
          d="M85 150 Q 100 160 115 150 L 110 170 Q 100 180 90 170 Z"
          fill="rgba(255,255,255,0.05)"
          stroke={currentColors.primary}
          strokeWidth="1.5"
        />

        {/* Head Shell */}
        <motion.path
          d="M60 60 Q 100 35 140 60 L 145 130 Q 100 165 55 130 Z"
          animate={{
            stroke: currentColors.primary,
            fill: stage >= 4 ? "rgba(251, 191, 36, 0.1)" : "url(#robotGradient)"
          }}
          strokeWidth="2.5"
          transition={{ duration: 0.5 }}
        />

        {/* Eyes Area */}
        <rect x="75" y="80" width="50" height="25" rx="12" fill="rgba(0,0,0,0.8)" />

        {/* Eyes */}
        <g>
          <motion.path
            d="M85 87 H 95 V 97 H 85 Z"
            animate={{
              scaleY: isReacting ? [1, 1.2, 1] : [1, 0.1, 1],
              fill: currentColors.primary
            }}
            transition={{
              scaleY: { repeat: Infinity, duration: isReacting ? 0.3 : 4, times: [0, 0.05, 0.1] }
            }}
            style={{ transformOrigin: "90px 92px" }}
          />
          <motion.path
            d="M105 87 H 115 V 97 H 105 Z"
            animate={{
              scaleY: isReacting ? [1, 1.2, 1] : [1, 0.1, 1],
              fill: currentColors.primary
            }}
            transition={{
              scaleY: { repeat: Infinity, duration: isReacting ? 0.3 : 4, times: [0, 0.05, 0.1], delay: 0.1 }
            }}
            style={{ transformOrigin: "110px 92px" }}
          />
        </g>

        {/* Mouth - Matched path segments for smooth animation */}
        <motion.path
          initial={{ d: "M90 120 Q 100 120 110 120" }}
          animate={{
            d: stage >= 3 ? "M90 120 Q 100 128 110 120" : "M90 120 Q 100 120 110 120",
            stroke: currentColors.primary,
            opacity: stage >= 4 ? 0.5 : 1
          }}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          transition={{ duration: 0.5 }}
        />

        {/* Antenna */}
        <motion.line
          x1="100" y1="45" x2="100" y2="30"
          stroke={currentColors.primary}
          strokeWidth="2"
          animate={{ strokeOpacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 2 }}
        />
        <motion.circle
          cx="100" cy="30" r="3"
          fill={currentColors.primary}
          animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
        />
      </motion.svg>
    </div>
  );
}
