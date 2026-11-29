"use client";
import { useCallback } from "react";
import { useLocale } from "next-intl";
import { invite, t } from "@/invite.config";
import { asset } from "@/lib/paths";
import { Section, type Mode } from "./Section";
import { LotusDivider } from "./Ornament";

/** Scene 3 text. In 2D mode the portrait is shown as a still image; in 3D it lives in the canvas. */
export function SectionBlessing({ index, mode }: { index: number; mode: Mode }) {
  const locale = useLocale();
  const b = invite.blessing;
  const build = useCallback((tl: gsap.core.Timeline, _el: HTMLElement, q: (s: string) => Element[]) => {
    // calm, slow fades only — no playful motion in this scene
    tl.from(q(".blessing__jaykar"), { opacity: 0, duration: 0.2, ease: "sine.out" }, 0.1)
      .from(q(".blessing__line"), { opacity: 0, duration: 0.2, ease: "sine.out" }, 0.3)
      .from(q(".blessing__kul"), { opacity: 0, duration: 0.2, ease: "sine.out" }, 0.45)
      .to(q(".blessing"), { opacity: 0, duration: 0.12 }, 0.85);
  }, []);
  return (
    <Section index={index} mode={mode} id="blessing" label={t(b.jaykar, locale)} build={build}>
      <div className="blessing">
        {mode === "2d" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="blessing__portrait" src={asset(invite.assets.portrait)} alt={t(b.portraitAlt, locale)} width={330} height={440} />
        ) : (
          <span className="sr-only" role="img" aria-label={t(b.portraitAlt, locale)} />
        )}
        <p className="blessing__jaykar deva-display gold-foil">{t(b.jaykar, locale)}</p>
        <LotusDivider />
        <p className="blessing__line">{t(b.line, locale)}</p>
        <p className="blessing__kul">{t(b.kuldaivat, locale)}</p>
      </div>
    </Section>
  );
}
