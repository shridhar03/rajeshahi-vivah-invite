import { invite, t, type Locale, type WeddingEvent } from "@/invite.config";

const toUtcStamp = (iso: string) =>
  new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

export function findEvent(id: string): WeddingEvent | undefined {
  return invite.events.find((e) => e.id === id);
}

export function buildIcs(events: WeddingEvent[], locale: Locale, siteUrl: string): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Rajeshahi Vivah//Invite//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  for (const e of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}-${toUtcStamp(e.start)}@rajeshahi-vivah`,
      `DTSTAMP:${toUtcStamp(new Date().toISOString())}`,
      `DTSTART:${toUtcStamp(e.start)}`,
      `DTEND:${toUtcStamp(e.end)}`,
      `SUMMARY:${esc(`${t(e.name, locale)} · ${t(invite.site.title, locale)}`)}`,
      `DESCRIPTION:${esc(`${t(e.description, locale)}\n${siteUrl}`)}`,
      `LOCATION:${esc(`${t(e.venue.name, locale)}, ${t(e.venue.address, locale)}`)}`,
      `GEO:${e.venue.latLng.replace(",", ";")}`,
      "BEGIN:VALARM", "TRIGGER:-PT3H", "ACTION:DISPLAY", `DESCRIPTION:${esc(t(e.name, locale))}`, "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  // RFC 5545 wants CRLF
  return lines.join("\r\n");
}

export function googleCalendarUrl(e: WeddingEvent, locale: Locale, siteUrl: string) {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${t(e.name, locale)} · ${t(invite.site.title, locale)}`,
    dates: `${toUtcStamp(e.start)}/${toUtcStamp(e.end)}`,
    details: `${t(e.description, locale)}\n${siteUrl}`,
    location: `${t(e.venue.name, locale)}, ${t(e.venue.address, locale)}`,
    ctz: "Asia/Kolkata",
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

export function directionsUrl(latLng: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(latLng)}`;
}

/** Browser download of a .ics file (no server needed on GitHub Pages). */
export function downloadIcs(events: WeddingEvent[], locale: Locale, siteUrl: string, filename = "wedding") {
  const blob = new Blob([buildIcs(events, locale, siteUrl)], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${filename}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
