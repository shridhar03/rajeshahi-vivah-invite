import { setRequestLocale } from "next-intl/server";
import Experience from "@/components/Experience";
import { invite, t } from "@/invite.config";
import { SITE_URL } from "@/lib/paths";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Experience locale={locale} invocation={t(invite.invocation, locale)} siteUrl={SITE_URL} />;
}
