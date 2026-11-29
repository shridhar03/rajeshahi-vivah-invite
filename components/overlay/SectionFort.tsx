"use client";
import { useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { invite, t } from "@/invite.config";
import { Section, type Mode } from "./Section";
import { LotusDivider } from "./Ornament";

export function SectionFort({ index, mode, guestName }: { index: number; mode: Mode; guestName?: string }) {
  const locale = useLocale();
  const tr = useTranslations();
  const build = useCallback((tl: gsap.core.Timeline, _el: HTMLElement, q: (s: string) => Element[]) => {
    tl.from(q(".fort__mono"), { opacity: 0, scale: 0.8, duration: 0.15 })
      .from(q(".fort__title"), { opacity: 0, y: 40, duration: 0.2 }, "<0.05")
      .from(q(".fort__sub, .fort__dear"), { opacity: 0, y: 20, duration: 0.15 }, "<0.1")
      .to(q(".fort__hint"), { opacity: 0, duration: 0.1 }, 0.1)
      .to(q(".scene__stage > *"), { opacity: 0, y: -60, duration: 0.2 }, 0.75);
  }, []);
  return (
    <Section index={index} mode={mode} id="fort" label={t(invite.site.title, locale)} build={build}>
      <div className="fort">
        <p className="fort__mono gold-foil" aria-hidden>{t(invite.couple.monogram, locale)}</p>
        <h1 className="fort__title deva-display">॥ {t(invite.site.title, locale)} ॥</h1>
        <LotusDivider className="fort__divider" />
        {guestName ? <p className="fort__dear">{tr("loader.dear")} <span className="gold-foil">{guestName}</span>,</p> : null}
        <p className="fort__sub">{tr("fort.subtitle")}</p>
        <p className="fort__hint" aria-hidden><span className="mouse" /> {tr("nav.scroll")}</p>
      </div>
    </Section>
  );
}
