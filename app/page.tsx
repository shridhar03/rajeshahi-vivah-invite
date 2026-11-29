import { BASE_PATH } from "@/lib/paths";

/**
 * GitHub Pages has no server redirects. This page forwards "/" to the Marathi
 * invitation, keeping any personalised ?g=guest-slug query.
 */
export default function RootRedirect() {
  const target = `${BASE_PATH}/mr/`;
  const js = `location.replace(${JSON.stringify(target)} + location.search + location.hash);`;
  return (
    <html lang="mr">
      <head>
        <meta httpEquiv="refresh" content={`0; url=${target}`} />
        <meta property="og:image" content={`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/og.jpg`} />
        <script dangerouslySetInnerHTML={{ __html: js }} />
      </head>
      <body style={{ background: "#14040a" }} />
    </html>
  );
}
