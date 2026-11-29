import { defineRouting } from "next-intl/routing";

// Static export (GitHub Pages) has no middleware, so every locale has a prefix:
// /mr/ (default), /en/, /hi/. The root "/" redirects to /mr/ (app/page.tsx).
export const routing = defineRouting({
  locales: ["mr", "en", "hi"],
  defaultLocale: "mr",
  localePrefix: "always",
});
