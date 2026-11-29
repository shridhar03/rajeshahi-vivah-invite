import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Tiro_Devanagari_Marathi, Yatra_One, Mukta, Cormorant_Garamond, Cinzel } from "next/font/google";
import { routing } from "@/i18n/routing";
import { invite, t } from "@/invite.config";
import { SITE_URL } from "@/lib/paths";
import "../globals.css";

const tiro = Tiro_Devanagari_Marathi({ weight: "400", subsets: ["devanagari", "latin"], variable: "--font-tiro", display: "swap" });
const yatra = Yatra_One({ weight: "400", subsets: ["devanagari", "latin"], variable: "--font-yatra", display: "swap" });
const mukta = Mukta({ weight: ["300", "400", "600"], subsets: ["devanagari", "latin"], variable: "--font-mukta", display: "swap" });
const cormorant = Cormorant_Garamond({ weight: ["400", "600"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-cormorant", display: "swap" });
const cinzel = Cinzel({ weight: ["400", "600"], subsets: ["latin"], variable: "--font-cinzel", display: "swap" });

export const viewport: Viewport = { themeColor: "#6B0F1A", width: "device-width", initialScale: 1, viewportFit: "cover" };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const title = t(invite.site.title, locale);
  const description = t(invite.site.description, locale);
  return {
    metadataBase: new URL(SITE_URL + "/"),
    title,
    description,
    openGraph: { title, description, type: "website", images: [{ url: `${SITE_URL}/og.jpg`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description },
    alternates: { languages: { mr: `${SITE_URL}/mr/`, en: `${SITE_URL}/en/`, hi: `${SITE_URL}/hi/` } },
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = (await import(`@/messages/${locale}.json`)).default;
  return (
    <html lang={locale} className={`${tiro.variable} ${yatra.variable} ${mukta.variable} ${cormorant.variable} ${cinzel.variable}`}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
