import React, { useRef } from "react";
import { motion } from "motion/react";

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  yOffset?: number;
  className?: string;
}

// Global counters to stagger synchronous mounts during the same render cycle
let batchCounter = 0;
let resetTimeout: any = null;

export default function ScrollReveal({
  children,
  delay = 0,
  duration = 0.6,
  yOffset = 30,
  className = ""
}: ScrollRevealProps) {
  // Determine index during synchronous rendering to stagger animations within the same page load/transition batch
  const indexRef = useRef<number>(-1);
  if (indexRef.current === -1) {
    indexRef.current = batchCounter++;
    
    // Clear and schedule a reset of the counter so later page loads or dynamic mounts start back at 0
    if (resetTimeout) {
      clearTimeout(resetTimeout);
    }
    resetTimeout = setTimeout(() => {
      batchCounter = 0;
      resetTimeout = null;
    }, 100);
  }

  // Smooth, subtle stagger delay (0.08s per section)
  const computedDelay = delay + indexRef.current * 0.08;

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ 
        duration, 
        ease: [0.21, 0.47, 0.32, 0.98], 
        delay: computedDelay 
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
