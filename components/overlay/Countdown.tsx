"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

const NF: Record<string, string> = { mr: "mr-IN", en: "en-IN", hi: "hi-IN" };

export function Countdown({ target }: { target: string }) {
  const tr = useTranslations("countdown");
  const locale = useLocale();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  if (now === null) return <div className="countdown" aria-hidden />;
  const left = Math.max(0, new Date(target).getTime() - now);
  if (left === 0) return <p className="countdown__arrived deva-display gold-foil">{tr("arrived")}</p>;
  const s = Math.floor(left / 1000);
  const parts = [
    { v: Math.floor(s / 86400), l: tr("days") },
    { v: Math.floor((s % 86400) / 3600), l: tr("hours") },
    { v: Math.floor((s % 3600) / 60), l: tr("minutes") },
    { v: s % 60, l: tr("seconds") },
  ];
  const nf = new Intl.NumberFormat(NF[locale] ?? "en-IN", { minimumIntegerDigits: 2 });
  return (
    <div className="countdown" role="timer" aria-live="off">
      {parts.map((p) => (
        <div key={p.l} className="countdown__cell">
          <span className="countdown__num gold-foil">{nf.format(p.v)}</span>
          <span className="countdown__lbl">{p.l}</span>
        </div>
      ))}
    </div>
  );
}
