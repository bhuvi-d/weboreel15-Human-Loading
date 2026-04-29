"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function CustomCursor() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: MouseEvent) => {
      if ((e.target as HTMLElement).tagName === "BUTTON" || (e.target as HTMLElement).closest("button")) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, []);

  return (
    <div className="hidden lg:block">
      {/* Central Dot */}
      <motion.div
        className="fixed top-0 left-0 w-1.5 h-1.5 bg-primary rounded-full pointer-events-none z-[100]"
        animate={{
          x: mousePosition.x - 3,
          y: mousePosition.y - 3,
          scale: isHovering ? 0 : 1,
        }}
        transition={{ type: "spring", damping: 30, stiffness: 400, mass: 0.2 }}
      />
      
      {/* Outer Circle Reticle */}
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 border border-primary/30 rounded-full pointer-events-none z-[100]"
        animate={{
          x: mousePosition.x - 16,
          y: mousePosition.y - 16,
          scale: isHovering ? 2.5 : 1,
          borderColor: isHovering ? "rgba(34, 211, 238, 0.8)" : "rgba(34, 211, 238, 0.3)",
          borderWidth: isHovering ? "2px" : "1px",
        }}
        transition={{ type: "spring", damping: 25, stiffness: 200, mass: 0.5 }}
      >
        {/* Reticle Crosshairs */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-[20%] h-[1px] bg-primary/40 absolute left-0" />
          <div className="w-[20%] h-[1px] bg-primary/40 absolute right-0" />
          <div className="h-[20%] w-[1px] bg-primary/40 absolute top-0" />
          <div className="h-[20%] w-[1px] bg-primary/40 absolute bottom-0" />
        </div>
      </motion.div>

      {/* Trailing Glow */}
      <motion.div
        className="fixed top-0 left-0 w-12 h-12 bg-primary/10 rounded-full pointer-events-none z-[99] blur-xl"
        animate={{
          x: mousePosition.x - 24,
          y: mousePosition.y - 24,
        }}
        transition={{ type: "spring", damping: 40, stiffness: 100, mass: 1 }}
      />
    </div>
  );
}
