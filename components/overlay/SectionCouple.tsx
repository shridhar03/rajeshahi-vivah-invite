"use client";
import { useCallback } from "react";
import { useLocale } from "next-intl";
import { invite, t, type Person } from "@/invite.config";
import { Section, type Mode } from "./Section";
import { LotusDivider, PaithaniBorder } from "./Ornament";

function PersonBlock({ p, relation, locale }: { p: Person; relation: string; locale: string }) {
  return (
    <div className="couple__person">
      <h3 className="couple__name embossed">{t(p.name, locale)}</h3>
      <p className="couple__parents">
        {locale === "en" ? <>{relation} {t(p.father, locale)} &amp; {t(p.mother, locale)}</> : <>{t(p.father, locale)} {t(invite.couple.and, locale)} {t(p.mother, locale)} {relation}</>}
      </p>
      <p className="couple__gharane">{t(p.gharane, locale)} · {t(p.city, locale)}</p>
    </div>
  );
}

/** Scene 4 text: names appear in embossed gold foil after the Antarpat falls. */
export function SectionCouple({ index, mode }: { index: number; mode: Mode }) {
  const locale = useLocale();
  const c = invite.couple;
  const build = useCallback((tl: gsap.core.Timeline, _el: HTMLElement, q: (s: string) => Element[]) => {
    tl.set(q(".couple"), { opacity: 0 }, 0)
      .to(q(".couple"), { opacity: 1, duration: 0.05 }, 0.5)
      .from(q(".couple__person"), { opacity: 0, y: 30, filter: "blur(8px)", stagger: 0.08, duration: 0.15 }, 0.52)
      .from(q(".couple__weds"), { opacity: 0, scale: 0.7, duration: 0.12 }, 0.6)
      .to(q(".couple"), { opacity: 0, y: -40, duration: 0.1 }, 0.9);
  }, []);
  return (
    <Section index={index} mode={mode} id="couple" label={`${t(c.groom.name, locale)} & ${t(c.bride.name, locale)}`} build={build}>
      <div className="couple">
        <PaithaniBorder className="couple__border couple__border--top" />
        <PersonBlock p={c.groom} relation={t(c.sonOf, locale)} locale={locale} />
        <div className="couple__weds">
          <LotusDivider />
          <p className="deva-display gold-foil">{t(c.weds, locale)}</p>
          <LotusDivider />
        </div>
        <PersonBlock p={c.bride} relation={t(c.daughterOf, locale)} locale={locale} />
        <PaithaniBorder className="couple__border couple__border--bottom" />
      </div>
    </Section>
  );
}
