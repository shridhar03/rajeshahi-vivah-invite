"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProgress } from "@react-three/drei";
import { useTranslations } from "next-intl";
import { useInvite } from "@/lib/store";

/**
 * Scene 0 — diya flame grows, the Ganesh invocation writes itself in gold ink,
 * and a kalash fills with liquid gold as assets load. Tapping Enter unlocks audio
 * and the page opens with an ink-bleed reveal.
 */
export function Loader({ invocation, guestName, onEnter, mode }: { invocation: string; guestName?: string; onEnter: () => void; mode: "3d" | "2d" | null }) {
  const t = useTranslations();
  const { progress: assetProgress, active } = useProgress();
  const warm = useInvite((s) => s.warm);
  const entered = useInvite((s) => s.entered);
  const [revealing, setRevealing] = useState(false);
  const [minTimeDone, setMinTimeDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => { const id = setTimeout(() => setMinTimeDone(true), 2600); return () => clearTimeout(id); }, []);

  const pct = mode === "2d" ? 100 : mode === null ? 5 : Math.round(Math.min(assetProgress || (active ? 0 : 100), 100) * 0.4 + warm * 60);
  const ready = minTimeDone && (mode === "2d" || (mode === "3d" && warm >= 1 && !active));

  const enter = () => {
    if (!ready || revealing) return;
    setRevealing(true);
    onEnter();
  };

  return (
    <AnimatePresence>
      {!entered ? (
        <motion.div
          ref={rootRef}
          className={`loader ${revealing ? "loader--reveal" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={invocation}
          onAnimationEnd={(e) => { if (revealing && e.target === e.currentTarget) useInvite.getState().setEntered(true); }}
        >
          <div className="loader__inner">
            <svg className="loader__invocation" viewBox="0 0 600 110" aria-hidden>
              <defs>
                <linearGradient id="goldInk" x1="0" x2="1">
                  <stop offset="0" stopColor="#8a6a12" /><stop offset="0.5" stopColor="#ffe08a" /><stop offset="1" stopColor="#b8901c" />
                </linearGradient>
              </defs>
              <text x="300" y="72" textAnchor="middle" className="invocation-text">{invocation}</text>
            </svg>

            <svg className="loader__diya" viewBox="0 0 200 200" aria-hidden>
              <defs>
                <radialGradient id="flameGlow" cx="0.5" cy="0.6" r="0.5">
                  <stop offset="0" stopColor="#fff3c4" stopOpacity="1" /><stop offset="0.35" stopColor="#ffb347" stopOpacity="0.8" /><stop offset="1" stopColor="#ff7722" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="clay" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b5562a" /><stop offset="1" stopColor="#5a1f0c" /></linearGradient>
              </defs>
              <circle cx="100" cy="80" r="70" fill="url(#flameGlow)" className="diya-glow" />
              <path className="diya-flame" d="M100 40 C 112 62, 116 78, 100 98 C 84 78, 88 62, 100 40 Z" fill="#ffd27a" />
              <path d="M100 58 C 106 70, 107 80, 100 92 C 93 80, 94 70, 100 58 Z" fill="#fff6e0" className="diya-flame" />
              <path d="M40 112 Q 100 160 160 112 Q 150 104 100 106 Q 50 104 40 112 Z" fill="url(#clay)" />
              <path d="M150 110 Q 172 104 176 96 Q 168 112 152 116 Z" fill="#8a3b1c" />
            </svg>

            {guestName ? <p className="loader__dear">{t("loader.dear")} <span className="gold-foil">{guestName}</span></p> : null}

            <div className="loader__kalash" aria-hidden>
              <svg viewBox="0 0 120 150">
                <defs>
                  <clipPath id="kalashClip">
                    <path d="M60 30 C 30 30 18 60 22 88 C 26 118 44 138 60 138 C 76 138 94 118 98 88 C 102 60 90 30 60 30 Z M44 22 h32 v10 h-32 z" />
                  </clipPath>
                  <linearGradient id="liquidGold" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffe08a" /><stop offset="1" stopColor="#a87b0e" /></linearGradient>
                </defs>
                <path d="M44 22 C 40 10 52 4 60 10 C 68 4 80 10 76 22" fill="#0B5D3B" />
                <g clipPath="url(#kalashClip)">
                  <rect x="0" y="0" width="120" height="150" fill="#3a1a0a" />
                  <rect x="0" y={138 - (pct / 100) * 116} width="120" height="150" fill="url(#liquidGold)" className="kalash-liquid" />
                </g>
                <path d="M60 30 C 30 30 18 60 22 88 C 26 118 44 138 60 138 C 76 138 94 118 98 88 C 102 60 90 30 60 30 Z" fill="none" stroke="#C9A227" strokeWidth="2" />
                <path d="M30 70 Q 60 80 90 70" stroke="#C9A227" strokeWidth="1.5" fill="none" />
              </svg>
              <span className="loader__pct" aria-live="polite">{pct}%</span>
            </div>

            <motion.button
              className="btn-royal loader__enter"
              onClick={enter}
              disabled={!ready}
              whileHover={ready ? { scale: 1.04 } : undefined}
              whileTap={ready ? { scale: 0.97 } : undefined}
              aria-label={`${t("loader.enter")} / Enter`}
            >
              {ready ? <>{t("loader.enter")} <span className="en">/ Enter</span></> : t("loader.loading")}
            </motion.button>
            <p className="loader__hint">🔊 {t("loader.sound")}</p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
