"use client";
import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { Section, type Mode } from "./Section";

export function SectionGate({ index, mode, guestName }: { index: number; mode: Mode; guestName?: string }) {
  const tr = useTranslations();
  const build = useCallback((tl: gsap.core.Timeline, _el: HTMLElement, q: (s: string) => Element[]) => {
    tl.set({}, {}, 0)
      .from(q(".gate__welcome"), { opacity: 0, scale: 1.3, letterSpacing: "0.4em", duration: 0.2 }, 0.3)
      .from(q(".gate__guest"), { opacity: 0, y: 20, duration: 0.15 }, 0.4)
      .to(q(".gate"), { opacity: 0, scale: 0.9, duration: 0.15 }, 0.75);
  }, []);
  return (
    <Section index={index} mode={mode} id="gate" label={tr("gate.welcome")} build={build}>
      <div className="gate">
        <h2 className="gate__welcome deva-display gold-foil">{tr("gate.welcome")}</h2>
        {guestName ? <p className="gate__guest">{guestName}</p> : null}
      </div>
    </Section>
  );
}
