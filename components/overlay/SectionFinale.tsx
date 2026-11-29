"use client";
import { useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { invite, t } from "@/invite.config";
import { scrollToTop } from "@/lib/scroll";
import { Section, type Mode } from "./Section";
import { GoldText } from "./GoldText";
import { LotusDivider } from "./Ornament";

export function SectionFinale({ index, mode, siteUrl, shareUrl }: { index: number; mode: Mode; siteUrl: string; shareUrl?: string }) {
  const locale = useLocale();
  const tr = useTranslations("finale");
  const h = invite.hosts;
  const wa = `https://wa.me/?text=${encodeURIComponent(`${t(invite.share.whatsappText, locale)}\n${shareUrl ?? siteUrl}`)}`;
  const build = useCallback((tl: gsap.core.Timeline, _el: HTMLElement, q: (s: string) => Element[]) => {
    tl.from(q(".finale__hosts, .finale__closing, .finale__actions"), { opacity: 0, y: 20, stagger: 0.06, duration: 0.15 }, 0.35);
  }, []);
  return (
    <Section index={index} mode={mode} id="finale" build={build}>
      <div className="finale">
        <GoldText as="h2" className="finale__title deva-display" text={t(invite.finale.title, locale)} />
        <LotusDivider />
        <p className="finale__closing">{t(h.closing, locale)}</p>
        <div className="finale__hosts">
          <p className="finale__hosts-title">{t(h.title, locale)}</p>
          {h.names.map((n, i) => <p key={i} className="gold-foil">{t(n, locale)}</p>)}
        </div>
        <div className="finale__actions">
          <a className="btn-royal" href={wa} target="_blank" rel="noopener noreferrer">{tr("share")}</a>
          <button className="btn-chip" onClick={scrollToTop}>↺ {tr("replay")}</button>
        </div>
        <p className="finale__jay deva-display" lang="mr">॥ जय भवानी ॥ जय शिवराय ॥</p>
      </div>
    </Section>
  );
}
