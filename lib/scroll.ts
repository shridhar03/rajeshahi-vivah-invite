"use client";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setScrollProgress } from "./store";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

/** Lenis smooth scroll bridged to GSAP's ticker and ScrollTrigger. */
export function initScroll(): () => void {
  if (typeof window === "undefined") return () => {};
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false });

  const onScroll = (l: Lenis) => {
    const max = Math.max(1, l.limit);
    setScrollProgress(l.scroll / max, l.velocity);
    ScrollTrigger.update();
  };
  lenis.on("scroll", onScroll);

  const raf = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  // initial
  setScrollProgress(window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));

  return () => {
    gsap.ticker.remove(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 2.4 });
  else el.scrollIntoView({ behavior: "smooth" });
}

export function lockScroll(locked: boolean) {
  if (!lenis) return;
  if (locked) lenis.stop(); else lenis.start();
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { duration: 3 }); else window.scrollTo({ top: 0, behavior: "smooth" });
}
