"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useInvite, type QualityTier } from "@/lib/store";
import { detectTier } from "@/lib/quality";
import { initScroll, lockScroll, scrollToId } from "@/lib/scroll";
import { audio } from "@/lib/audio";
import { invite } from "@/invite.config";
import { sceneIndex } from "@/lib/timeline";
import { resolveGuest, type Guest } from "@/lib/guests";
import { Loader } from "./loader/Loader";
import { AudioToggle } from "./ui/AudioToggle";
import { LanguageToggle } from "./ui/LanguageToggle";
import { ScrollProgress } from "./ui/ScrollProgress";
import { Static2D } from "./fallback/Static2D";
import type { Mode } from "./overlay/Section";
import { SectionFort } from "./overlay/SectionFort";
import { SectionGate } from "./overlay/SectionGate";
import { SectionBlessing } from "./overlay/SectionBlessing";
import { SectionCouple } from "./overlay/SectionCouple";
import { SectionFamilies } from "./overlay/SectionFamilies";
import { SectionEvents } from "./overlay/SectionEvents";
import { SectionMuhurta } from "./overlay/SectionMuhurta";
import { SectionVenue } from "./overlay/SectionVenue";
import { SectionRsvp } from "./overlay/SectionRsvp";
import { SectionFinale } from "./overlay/SectionFinale";

// The WebGL stage is code-split and never server-rendered.
const StageCanvas = dynamic(() => import("./canvas/StageCanvas"), { ssr: false });

export interface ExperienceProps {
  locale: string;
  invocation: string;
  siteUrl: string;
}

export default function Experience({ locale, invocation, siteUrl }: ExperienceProps) {
  const tr = useTranslations("nav");
  const [tier, setTierLocal] = useState<QualityTier | null>(null);
  const [reduced, setReduced] = useState(false);
  const entered = useInvite((s) => s.entered);
  const [guest, setGuest] = useState<Guest | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    useInvite.getState().setReducedMotion(mq.matches);
    detectTier().then((t) => { setTierLocal(t); useInvite.getState().setTier(t); });
    const stop = initScroll();
    lockScroll(true);
    document.documentElement.classList.add("is-locked");
    if (process.env.NODE_ENV !== "production" && location.search.includes("studio")) void import("@/lib/theatre").then((m) => m.initTheatreStudio());
    void resolveGuest(new URLSearchParams(location.search).get("g"), locale).then(setGuest);
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!entered) return;
    lockScroll(false);
    document.documentElement.classList.remove("is-locked");
  }, [entered]);

  const mode: Mode | null = tier === null ? null : tier === 0 || reduced ? "2d" : "3d";

  const onEnter = () => {
    audio.start();
    useInvite.getState().setAudioOn(true);
    lockScroll(false);
    document.documentElement.classList.remove("is-locked");
  };

  const shareUrl = guest ? `${siteUrl}/${locale}/?g=${guest.slug}` : `${siteUrl}/${locale}/`;

  return (
    <>
      <a href="#rsvp" className="skip-link" onClick={(e) => { e.preventDefault(); scrollToId("rsvp"); }}>{tr("skip")}</a>

      {mode === "3d" && tier && tier > 0 ? (
        <div className="stage" aria-hidden><StageCanvas tier={tier as 1 | 2 | 3} /></div>
      ) : null}
      {mode === "2d" ? <Static2D /> : null}

      <Loader invocation={invocation} guestName={guest?.name} onEnter={onEnter} mode={mode} />

      <header className="hud">
        <LanguageToggle />
        <AudioToggle />
      </header>
      {mode ? <ScrollProgress /> : null}

      {mode ? (
        <main className={`overlay overlay--${mode}`}>
          <SectionFort index={sceneIndex("fort")} mode={mode} guestName={guest?.name} />
          <SectionGate index={sceneIndex("gate")} mode={mode} guestName={guest?.name} />
          <SectionBlessing index={sceneIndex("blessing")} mode={mode} />
          <SectionCouple index={sceneIndex("couple")} mode={mode} />
          <SectionFamilies index={sceneIndex("families")} mode={mode} />
          <SectionEvents index={sceneIndex("events")} mode={mode} siteUrl={siteUrl} />
          <SectionMuhurta index={sceneIndex("muhurta")} mode={mode} />
          <SectionVenue index={sceneIndex("venue")} mode={mode} />
          <SectionRsvp index={sceneIndex("rsvp")} mode={mode} guestSlug={guest?.slug} maxGuests={guest?.maxGuests ?? invite.rsvp.maxGuests} />
          <SectionFinale index={sceneIndex("finale")} mode={mode} siteUrl={siteUrl} shareUrl={shareUrl} />
        </main>
      ) : null}
    </>
  );
}
