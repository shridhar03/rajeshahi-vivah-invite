"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { invite, t } from "@/invite.config";
import { directionsUrl } from "@/lib/calendar";
import { Section, type Mode } from "./Section";

export function SectionVenue({ index, mode }: { index: number; mode: Mode }) {
  const locale = useLocale();
  const tr = useTranslations("venue");
  const v = invite.venue;
  const mapRef = useRef<HTMLDivElement>(null);
  const [showMap, setShowMap] = useState(false);
  // Only load the Google Map iframe when the guest gets close (keeps initial load small).
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShowMap(true); io.disconnect(); } }, { rootMargin: "100% 0px" });
    if (mapRef.current) io.observe(mapRef.current);
    return () => io.disconnect();
  }, []);
  const build = useCallback((tl: gsap.core.Timeline, _el: HTMLElement, q: (s: string) => Element[]) => {
    tl.from(q(".venue__card"), { opacity: 0, x: -40, duration: 0.2 }, 0.1)
      .to(q(".venue__card"), { opacity: 0, duration: 0.1 }, 0.9);
  }, []);
  return (
    <Section index={index} mode={mode} id="venue" label={tr("title")} build={build}>
      <div className="venue">
        <div className="venue__card parchment">
          <h2 className="deva-display">{tr("title")}</h2>
          <p className="venue__name">{t(v.name, locale)}</p>
          <address>{t(v.address, locale)}</address>
          <div className="venue__map" ref={mapRef}>
            {showMap ? <iframe title={t(v.name, locale)} src={v.embedSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /> : null}
          </div>
          <div className="venue__actions">
            <a className="btn-royal btn-royal--small" href={directionsUrl(v.latLng)} target="_blank" rel="noopener noreferrer">🧭 {tr("directions")}</a>
            <a className="btn-chip" href={v.mapsUrl} target="_blank" rel="noopener noreferrer">{tr("open")}</a>
          </div>
        </div>
      </div>
    </Section>
  );
}
