"use client";

import { motion } from "framer-motion";

interface DelayBadgeProps {
  delayMinutes: number;
  className?: string;
}

export function DelayBadge({ delayMinutes, className = "" }: DelayBadgeProps) {
  const isOnTime = delayMinutes <= 0;

  return (
    <motion.div
      key={delayMinutes}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${className}`}
      initial={false}
      animate={{
        backgroundColor: isOnTime ? "#b8e0c8" : "#f28c88",
        color: isOnTime ? "#0d5c2e" : "#8b2a26",
      }}
      transition={{ duration: 0.3 }}
    >
      <span className="text-xs font-medium uppercase tracking-wide">
        {isOnTime ? "On time" : "Delay"}
      </span>
      <motion.span
        className="delay-number text-xl font-bold tabular-nums"
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        {isOnTime ? "0" : delayMinutes}
      </motion.span>
      {!isOnTime && <span className="text-xs font-medium">min</span>}
    </motion.div>
  );
}
