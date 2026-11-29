"use client";
import { useLayoutEffect, useRef, type ElementType } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(SplitText, ScrollTrigger);

const DEVANAGARI = /[ऀ-ॿ]/;

/**
 * Letter-by-letter gold reveal with SplitText.
 * Devanagari is split by WORDS, never by characters: splitting would break
 * conjuncts and matras (e.g. "श्री" must stay one cluster).
 */
export function GoldText({ as: Tag = "p", text, className = "", delay = 0, scroll = true, lang }: {
  as?: ElementType; text: string; className?: string; delay?: number; scroll?: boolean; lang?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const deva = DEVANAGARI.test(text);
    const ctx = gsap.context(() => {
      const split = SplitText.create(ref.current!, { type: deva ? "words" : "chars,words", aria: "auto" });
      const targets = deva ? split.words : split.chars;
      const tween = gsap.from(targets, {
        opacity: 0, yPercent: 40, filter: "blur(6px)",
        stagger: deva ? 0.09 : 0.025, duration: 1.1, ease: "power3.out", delay, paused: scroll,
      });
      // IntersectionObserver (not ScrollTrigger) because the text lives in a sticky stage.
      if (scroll) {
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) tween.play(); else tween.reverse(); }, { threshold: 0.6 });
        io.observe(ref.current!);
        return () => io.disconnect();
      }
    }, ref);
    return () => ctx.revert();
  }, [text, delay, scroll]);
  return <Tag ref={ref} className={`gold-foil ${className}`} lang={lang}>{text}</Tag>;
}
