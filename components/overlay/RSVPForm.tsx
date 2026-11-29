"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { invite, t } from "@/invite.config";
import { audio } from "@/lib/audio";
import { submitRsvp } from "@/lib/rsvp";
import { WaxSeal } from "./WaxSeal";
import { formatDate } from "./EventCard";

type Status = "idle" | "sending" | "done" | "error";

export function RSVPForm({ guestSlug, maxGuests = invite.rsvp.maxGuests }: { guestSlug?: string; maxGuests?: number }) {
  const locale = useLocale();
  const tr = useTranslations("rsvp");
  const [status, setStatus] = useState<Status>("idle");
  const [attending, setAttending] = useState(true);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      await submitRsvp({
        name: fd.get("name"),
        phone: fd.get("phone"),
        email: fd.get("email") || undefined,
        attending,
        guests: attending ? Number(fd.get("guests") || 1) : 0,
        events: attending ? fd.getAll("events") : [],
        message: fd.get("message") || undefined,
        guestSlug,
        locale,
        website: fd.get("website"), // honeypot
      });
      audio.cue("seal");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="rsvp parchment parchment--scroll" data-lenis-prevent>
      <h2 className="rsvp__title deva-display">{t(invite.rsvp.title, locale)}</h2>
      <p className="rsvp__intro">{tr("intro")}</p>
      <p className="rsvp__deadline">{tr("deadline")}: <strong>{formatDate(invite.rsvp.deadline, locale)}</strong></p>
      <AnimatePresence mode="wait">
        {status === "done" ? (
          <motion.div key="done" className="rsvp__done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <WaxSeal monogram={t(invite.couple.monogram, "en").replace(/\s|❖/g, "")} />
            <p className="deva-display">{tr("thanks")}</p>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} className="rsvp__form" exit={{ opacity: 0, y: -10 }}>
            <label>{tr("name")}<input name="name" required maxLength={120} autoComplete="name" /></label>
            <label>{tr("phone")}<input name="phone" required inputMode="tel" pattern="[0-9+\-\s]{7,20}" autoComplete="tel" /></label>
            <label>{tr("email")}<input name="email" type="email" maxLength={200} autoComplete="email" /></label>
            <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden />
            <fieldset className="rsvp__attend">
              <legend>{tr("attending")}</legend>
              <button type="button" className={`seg ${attending ? "is-on" : ""}`} aria-pressed={attending} onClick={() => setAttending(true)}>{tr("yes")}</button>
              <button type="button" className={`seg ${!attending ? "is-on" : ""}`} aria-pressed={!attending} onClick={() => setAttending(false)}>{tr("no")}</button>
            </fieldset>
            {attending ? (
              <>
                <label>{tr("count")}
                  <select name="guests" defaultValue="2">{Array.from({ length: maxGuests }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</select>
                </label>
                <fieldset className="rsvp__events">
                  <legend>{tr("events")}</legend>
                  {invite.events.map((e) => (
                    <label key={e.id} className="check"><input type="checkbox" name="events" value={e.id} defaultChecked={e.id === "lagna"} /> {t(e.name, locale)}</label>
                  ))}
                </fieldset>
              </>
            ) : null}
            <label>{tr("message")}<textarea name="message" rows={3} maxLength={1000} /></label>
            <motion.button className="btn-royal" type="submit" disabled={status === "sending"} whileTap={{ scale: 0.96 }}>
              {status === "sending" ? tr("sending") : <>🔏 {tr("submit")}</>}
            </motion.button>
            {status === "error" ? <p role="alert" className="rsvp__error">{tr("error")}</p> : null}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
