"use client";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { t, type Locale, type WeddingEvent } from "@/invite.config";
import { downloadIcs, googleCalendarUrl } from "@/lib/calendar";

const INTL: Record<string, string> = { mr: "mr-IN", en: "en-IN", hi: "hi-IN" };

export function formatDate(iso: string, locale: string) {
  return new Intl.DateTimeFormat(INTL[locale] ?? "en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(iso));
}
export function formatTime(iso: string, locale: string) {
  return new Intl.DateTimeFormat(INTL[locale] ?? "en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date(iso));
}

export function EventCard({ e, siteUrl }: { e: WeddingEvent; siteUrl: string }) {
  const locale = useLocale();
  const tr = useTranslations("events");
  return (
    <motion.article className="event-card parchment" style={{ ["--tint" as string]: e.tint }} whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
      <h3 className="event-card__name deva-display">{t(e.name, locale)}</h3>
      <p className="event-card__desc">{t(e.description, locale)}</p>
      <dl>
        <div><dt className="sr-only">Date</dt><dd className="event-card__date">{formatDate(e.start, locale)}</dd></div>
        <div><dt className="sr-only">Time</dt><dd>{formatTime(e.start, locale)} – {formatTime(e.end, locale)}</dd></div>
        <div><dt>{tr("venue")}</dt><dd>{t(e.venue.name, locale)}</dd></div>
        <div><dt>{tr("dress")}</dt><dd>{t(e.dressCode, locale)}</dd></div>
      </dl>
      <div className="event-card__actions">
        <a className="btn-chip" href={e.venue.mapsUrl} target="_blank" rel="noopener noreferrer">📍 {tr("map")}</a>
        <button type="button" className="btn-chip" onClick={() => downloadIcs([e], locale as Locale, siteUrl, e.id)}>📅 .ics</button>
        <a className="btn-chip" href={googleCalendarUrl(e, locale as Locale, siteUrl)} target="_blank" rel="noopener noreferrer">{tr("google")}</a>
      </div>
    </motion.article>
  );
}
