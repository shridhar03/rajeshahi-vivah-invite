"use client";
import { useLocale, useTranslations } from "next-intl";
import { routing } from "@/i18n/routing";
import { BASE_PATH } from "@/lib/paths";

const LABEL: Record<string, string> = { mr: "मराठी", en: "EN", hi: "हिंदी" };

/** Static-export friendly: a full navigation to /<locale>/ keeping the ?g= guest query. */
export function LanguageToggle() {
  const locale = useLocale();
  const t = useTranslations("nav");
  const go = (l: string) => { if (l !== locale) window.location.assign(`${BASE_PATH}/${l}/${window.location.search}`); };
  return (
    <div className="lang" role="group" aria-label={t("language")}>
      {routing.locales.map((l) => (
        <button key={l} className={`lang__btn ${l === locale ? "is-active" : ""}`} aria-pressed={l === locale} lang={l} onClick={() => go(l)}>
          {LABEL[l]}
        </button>
      ))}
    </div>
  );
}
