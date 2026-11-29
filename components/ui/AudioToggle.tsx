"use client";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useInvite } from "@/lib/store";
import { audio } from "@/lib/audio";

export function AudioToggle() {
  const t = useTranslations("nav");
  const on = useInvite((s) => s.audioOn);
  const set = useInvite((s) => s.setAudioOn);
  const toggle = () => { audio.setMuted(on); set(!on); };
  return (
    <motion.button className="chip" onClick={toggle} whileTap={{ scale: 0.9 }} aria-pressed={on} aria-label={on ? t("mute") : t("unmute")}>
      <span aria-hidden className={`eq ${on ? "eq--on" : ""}`}><i /><i /><i /></span>
    </motion.button>
  );
}
