"use client";
import { useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { invite, t, type Locale } from "@/invite.config";
import { downloadIcs } from "@/lib/calendar";
import { SITE_URL } from "@/lib/paths";
import { Section, type Mode } from "./Section";
import { Countdown } from "./Countdown";

export function SectionMuhurta({ index, mode }: { index: number; mode: Mode }) {
  const locale = useLocale();
  const tr = useTranslations();
  const build = useCallback((tl: gsap.core.Timeline, _el: HTMLElement, q: (s: string) => Element[]) => {
    tl.from(q(".muhurta > *"), { opacity: 0, y: 30, stagger: 0.05, duration: 0.2 }, 0.15)
      .to(q(".muhurta"), { opacity: 0, duration: 0.1 }, 0.9);
  }, []);
  return (
    <Section index={index} mode={mode} id="muhurta" label={t(invite.muhurta.label, locale)} build={build}>
      <div className="muhurta">
        <p className="muhurta__kicker">{tr("countdown.title")}</p>
        <Countdown target={invite.muhurta.start} />
        <h2 className="muhurta__label deva-display gold-foil">{t(invite.muhurta.label, locale)}</h2>
        <p className="muhurta__date">{t(invite.muhurta.display, locale)}</p>
        <button type="button" className="btn-royal btn-royal--small" onClick={() => downloadIcs(invite.events, locale as Locale, SITE_URL)}>📅 {tr("events.calendar")}</button>
      </div>
    </Section>
  );
}
