"use client";
import { useRef } from "react";
import { audio, type Cue } from "@/lib/audio";

/** Returns a function to call each frame with t; fires `cue` when t crosses `at` going forward. */
export function useCue(at: number, cue: Cue) {
  const last = useRef(0);
  return (t: number) => {
    if (last.current < at && t >= at) audio.cue(cue);
    last.current = t;
  };
}

export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
