"use client";
import { useCallback } from "react";
import { Section, type Mode } from "./Section";
import { RSVPForm } from "./RSVPForm";

export function SectionRsvp({ index, mode, guestSlug, maxGuests }: { index: number; mode: Mode; guestSlug?: string; maxGuests?: number }) {
  const build = useCallback((tl: gsap.core.Timeline, _el: HTMLElement, q: (s: string) => Element[]) => {
    tl.from(q(".rsvp"), { opacity: 0, y: 60, scaleY: 0.6, transformOrigin: "50% 0%", duration: 0.2 }, 0.0);
  }, []);
  return (
    <Section index={index} mode={mode} id="rsvp" build={build} className="scene--tall-content">
      <RSVPForm guestSlug={guestSlug} maxGuests={maxGuests} />
    </Section>
  );
}
