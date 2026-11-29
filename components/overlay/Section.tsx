"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SCENES } from "@/lib/timeline";

gsap.registerPlugin(ScrollTrigger);

export type Mode = "3d" | "2d";

/**
 * A DOM section whose scroll length equals its 3D scene's length, so text and camera stay locked.
 * Content sits in a sticky full-screen stage. `build` receives a scrubbed GSAP timeline
 * (0→1 over the section). In 2D/reduced-motion mode it is replaced by a single gentle fade-in.
 */
export function Section({ index, mode, id, label, className = "", children, build }: {
  index: number; mode: Mode; id: string; label?: string; className?: string; children: ReactNode;
  build?: (tl: gsap.core.Timeline, el: HTMLElement, q: (sel: string) => Element[]) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const ctx = gsap.context(() => {
      if (mode === "2d") {
        // 2D / reduced motion: one gentle fade-in, no scrubbed choreography or exits.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        gsap.from(el.querySelectorAll(".scene__stage > *"), {
          opacity: 0, y: 24, duration: 0.9, stagger: 0.12, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 75%", toggleActions: "play none none none" },
        });
        return;
      }
      if (!build) return;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      build(tl, el, gsap.utils.selector(el) as (s: string) => Element[]);
    }, el);
    return () => ctx.revert();
  }, [build, mode]);

  const len = SCENES[index].length;
  return (
    <section
      ref={ref}
      id={id}
      aria-label={label}
      className={`scene scene--${SCENES[index].id} ${mode === "2d" ? "scene--2d" : ""} ${className}`}
      style={mode === "3d" ? { height: `${len * 100}svh` } : undefined}
    >
      <div className="scene__stage">{children}</div>
    </section>
  );
}
