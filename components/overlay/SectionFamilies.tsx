"use client";
import { useCallback } from "react";
import { useLocale } from "next-intl";
import { invite, t } from "@/invite.config";
import { asset } from "@/lib/paths";
import { Section, type Mode } from "./Section";

export function SectionFamilies({ index, mode }: { index: number; mode: Mode }) {
  const locale = useLocale();
  const f = invite.families;
  const build = useCallback((tl: gsap.core.Timeline, _el: HTMLElement, q: (s: string) => Element[]) => {
    tl.from(q(".family"), { clipPath: "inset(0 0 100% 0)", duration: 0.35, stagger: 0.05 }, 0.08)
      .from(q(".family li"), { opacity: 0, y: 10, stagger: 0.03, duration: 0.1 }, 0.3)
      .to(q(".families"), { opacity: 0, duration: 0.1 }, 0.9);
  }, []);
  return (
    <Section index={index} mode={mode} id="families" build={build}>
      <div className="families">
        {[f.groomSide, f.brideSide].map((side, i) => (
          <article key={i} className="family parchment">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="family__crest" src={asset(side.crest)} alt="" width={72} height={72} />
            <h3 className="family__title deva-display">{t(side.title, locale)}</h3>
            <ul>{side.lines.map((l, k) => <li key={k}>{t(l, locale)}</li>)}</ul>
          </article>
        ))}
      </div>
    </Section>
  );
}
