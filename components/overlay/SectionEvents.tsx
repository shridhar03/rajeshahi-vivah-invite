"use client";
import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { invite } from "@/invite.config";
import { Section, type Mode } from "./Section";
import { EventCard } from "./EventCard";

/** Scene 6: horizontal scroll of ceremony cards, scrubbed in lockstep with the arch colonnade. */
export function SectionEvents({ index, mode, siteUrl }: { index: number; mode: Mode; siteUrl: string }) {
  const tr = useTranslations("events");
  const build = useCallback((tl: gsap.core.Timeline, el: HTMLElement, q: (s: string) => Element[]) => {
    if (mode !== "3d") return;
    const track = q(".events__track")[0] as HTMLElement;
    tl.from(q(".events__title"), { opacity: 0, y: 30, duration: 0.05 }, 0)
      .to(track, { x: () => -(track.scrollWidth - el.clientWidth), duration: 0.9, ease: "none" }, 0.05)
      .to(q(".events__title"), { opacity: 0, duration: 0.05 }, 0.95);
  }, [mode]);
  return (
    <Section index={index} mode={mode} id="events" label={tr("title")} build={build}>
      <div className="events">
        <h2 className="events__title deva-display gold-foil">{tr("title")}</h2>
        <div className="events__track">
          {invite.events.map((e) => <EventCard key={e.id} e={e} siteUrl={siteUrl} />)}
        </div>
      </div>
    </Section>
  );
}
