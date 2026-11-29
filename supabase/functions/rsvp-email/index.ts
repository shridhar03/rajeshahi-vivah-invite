// Supabase Edge Function: sends a confirmation email (Resend) when an RSVP is inserted.
// Wire it up with a Database Webhook: Database → Webhooks → table "rsvps", event INSERT,
// type "Supabase Edge Function" → rsvp-email. See README "Confirmation emails".
//
// Secrets:  supabase secrets set RESEND_API_KEY=re_... RSVP_FROM_EMAIL="Vivah <invite@yourdomain.com>" \
//           RSVP_NOTIFY_EMAIL=hosts@yourdomain.com WEBHOOK_SECRET=<random>

interface Rsvp { name: string; email: string | null; attending: boolean; guest_count: number; events: string[]; locale: string; message: string | null }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const TXT = {
  mr: { dear: "प्रिय", yes: "धन्यवाद! आपल्या स्वागतासाठी आम्ही उत्सुक आहोत.", no: "कळवल्याबद्दल धन्यवाद. आपली उणीव भासेल.", title: "राजेशाही विवाह सोहळा" },
  hi: { dear: "प्रिय", yes: "धन्यवाद! आपके स्वागत के लिए हम उत्सुक हैं।", no: "सूचित करने के लिए धन्यवाद।", title: "राजसी विवाह समारोह" },
  en: { dear: "Dear", yes: "Thank you! We look forward to welcoming you.", no: "Thank you for letting us know. We will miss you.", title: "A Royal Maratha Wedding" },
};

async function send(to: string, subject: string, html: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: Deno.env.get("RSVP_FROM_EMAIL"), to, subject, html }),
  });
  if (!r.ok) console.error("resend failed", await r.text());
}

Deno.serve(async (req) => {
  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (secret && req.headers.get("x-webhook-secret") !== secret) return new Response("forbidden", { status: 403 });
  const payload = await req.json();
  const r = payload.record as Rsvp;
  const L = (TXT as Record<string, { dear: string; yes: string; no: string; title: string }>)[r.locale] ?? TXT.mr;
  const html = `<div style="font-family:Georgia,serif;background:#F8F1E3;color:#3a0b10;padding:24px;border:3px double #C9A227">
    <p style="text-align:center;color:#6B0F1A">॥ श्री गणेशाय नमः ॥</p>
    <h2 style="text-align:center;color:#6B0F1A">${L.title}</h2>
    <p>${L.dear} ${esc(r.name)},</p><p>${r.attending ? L.yes : L.no}</p>
    <p style="text-align:center">॥ जय भवानी ॥ जय शिवराय ॥</p></div>`;
  const jobs: Promise<unknown>[] = [];
  if (r.email) jobs.push(send(r.email, L.title, html));
  const notify = Deno.env.get("RSVP_NOTIFY_EMAIL");
  if (notify) jobs.push(send(notify, `RSVP: ${r.name} (${r.attending ? r.guest_count : "no"})`, `<pre>${esc(JSON.stringify(r, null, 2))}</pre>`));
  await Promise.allSettled(jobs);
  return new Response("ok");
});
