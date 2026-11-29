"use client";
import { motion } from "framer-motion";

/** Wax-seal stamp: drops in, squashes, settles with a royal monogram. */
export function WaxSeal({ monogram }: { monogram: string }) {
  return (
    <motion.div
      className="wax-seal"
      initial={{ scale: 2.4, opacity: 0, rotate: -25, y: -80 }}
      animate={{ scale: [2.4, 0.9, 1.06, 1], opacity: 1, rotate: [-25, 4, -2, 0], y: 0 }}
      transition={{ duration: 0.9, times: [0, 0.55, 0.8, 1], ease: "easeOut" }}
      aria-hidden
    >
      <svg viewBox="0 0 120 120">
        <defs>
          <radialGradient id="wax" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#c0283a" /><stop offset="1" stopColor="#5a0a14" /></radialGradient>
        </defs>
        <path d="M60 6 C 74 4 80 14 92 14 C 104 18 104 30 110 40 C 118 52 112 62 114 74 C 112 88 100 92 94 102 C 84 112 72 108 60 114 C 46 112 38 112 28 104 C 18 96 10 88 8 74 C 4 62 10 52 10 40 C 14 28 22 22 32 14 C 42 8 50 8 60 6 Z" fill="url(#wax)" />
        <circle cx="60" cy="60" r="38" fill="none" stroke="#3a050c" strokeWidth="3" opacity=".6" />
        <circle cx="60" cy="60" r="33" fill="none" stroke="#e0606e" strokeWidth="1" opacity=".5" />
        <text x="60" y="70" textAnchor="middle" fontSize="26" fill="#3a050c" opacity=".85" fontFamily="var(--font-cinzel), serif">{monogram}</text>
      </svg>
    </motion.div>
  );
}
