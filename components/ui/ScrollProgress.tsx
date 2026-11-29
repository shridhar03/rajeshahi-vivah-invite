"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { frame } from "@/lib/store";

/** A thin gold thread down the right edge with a diya marking progress. */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tick = () => { if (bar.current) bar.current.style.setProperty("--p", String(frame.progress)); };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);
  return <div ref={bar} className="progress" aria-hidden><span className="progress__fill" /><span className="progress__diya" /></div>;
}
