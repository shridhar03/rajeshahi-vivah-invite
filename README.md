# ॥ राजेशाही विवाह सोहळा ॥: Royal Maratha Wedding Invitation

A cinematic, scroll-driven 3D wedding invitation (Marathi / English / Hindi) for a Maratha
royal-family wedding, with the blessings of Chhatrapati Shivaji Maharaj.
Built with Next.js 15, React Three Fiber, custom GLSL, GSAP + Lenis. It is **hosted entirely on GitHub Pages**.

- Storyboard and architecture: [`docs/STORYBOARD.md`](docs/STORYBOARD.md)
- Blender asset spec: [`docs/BLENDER_ASSETS.md`](docs/BLENDER_ASSETS.md)
- **All content (names, dates, venues, text): [`invite.config.ts`](invite.config.ts)**

## Quick start

```bash
npm install
cp .env.example .env.local      # optional: add Supabase keys for real RSVPs
npm run dev                     # http://localhost:3000/mr/
```

Useful URL flags:

| Flag | Effect |
|---|---|
| `?tier=0` … `?tier=3` | force a quality tier (`0` = 2D fallback, no WebGL) |
| `?g=patil-kaka` | personalised invitation ("प्रिय पाटील काका") |
| `?studio` | (dev only) Theatre.js studio to author camera fly-throughs |

## Editing the content

Open `invite.config.ts` and replace every `[BRACKETED]` placeholder. Each line has `mr`, `en`
and `hi` versions. Dates use ISO format with `+05:30`. The countdown, calendar files and
event cards all read from this file. Interface labels (buttons, form labels) are in `messages/*.json`.

## Deploy on GitHub Pages

The workflow `.github/workflows/deploy.yml` builds a static export and publishes it on every
push to `main`.

1. In the repo, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
2. (Optional, for real RSVPs) open **Settings → Secrets and variables → Actions → Variables** and add:
   - `SUPABASE_URL`: `https://xxxx.supabase.co`
   - `SUPABASE_ANON_KEY`: the anon/public key. It's safe to publish because RLS only allows inserts.
3. Push to `main`. Your site goes live at `https://<user>.github.io/<repo>/`.

Custom domain: add it in Settings → Pages, then set the repository variables `BASE_PATH` to an empty
value and `SITE_URL` to `https://your-domain`.

Without Supabase variables, the site still works and the RSVP form runs in demo mode (nothing is saved).

## Supabase (RSVP)

1. Create a project at supabase.com.
2. In the SQL editor, run [`supabase/migrations/0001_rsvp.sql`](supabase/migrations/0001_rsvp.sql)
   (or `supabase db push` with the CLI).
3. Copy the Project URL and anon key into the GitHub variables above, or into `.env.local`.
4. Add personalised guests to the `guests` table (`slug`, `display_name`, `display_name_en`, `max_guests`).
   Share `https://<site>/mr/?g=<slug>`.
5. To read RSVPs, use the Supabase Table editor, or add your Auth user id to `public.hosts`
   to read them through the API. The `rsvp_summary` view totals people per ceremony.

**Security model:** the browser uses the public anon key. RLS lets anon **insert** RSVPs only.
CHECK constraints validate every field, and triggers cap party size and limit 5 replies per phone.
Anon cannot list RSVPs or guests. A guest name can only be fetched one slug at a time through `get_guest()`.

### Confirmation emails (optional, Resend)

```bash
supabase functions deploy rsvp-email --no-verify-jwt
supabase secrets set RESEND_API_KEY=re_xxx RSVP_FROM_EMAIL="Vivah <invite@yourdomain.com>" \
  RSVP_NOTIFY_EMAIL=hosts@yourdomain.com WEBHOOK_SECRET=$(openssl rand -hex 16)
```

Then in **Database → Webhooks**, create a webhook on `rsvps` for `INSERT`. Choose the type
"Supabase Edge Function" and the function `rsvp-email`, and add the header
`x-webhook-secret: <WEBHOOK_SECRET>`.

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | auto in CI / `.env.local` | absolute URL for share links, calendar, OG image |
| `NEXT_PUBLIC_BASE_PATH` | auto in CI | `/<repo>` for project pages, empty for a custom domain |
| `NEXT_PUBLIC_SUPABASE_URL` | repo variable `SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | repo variable `SUPABASE_ANON_KEY` | public anon key |
| `NEXT_PUBLIC_GPU_BENCHMARKS_URL` | optional | self-hosted detect-gpu benchmarks |

## Asset pipeline

```bash
# 1. Export Blender scenes as .glb into assets-src/ (spec: docs/BLENDER_ASSETS.md)
# 2. Compress (Meshopt + KTX2; needs KTX-Software `toktx` on PATH for KTX2)
npm run assets:optimize            # or: npm run assets:optimize -- --draco
# 3. Load in a scene: useGLTF(asset('/models/fort.glb'))
npm run og                         # regenerate the WhatsApp preview image (public/og.jpg) from scripts/og.html
```

## Audio

Nothing plays until the guest taps **प्रवेश करा / Enter**. With no audio files present, `lib/audio.ts`
synthesises an **original** score in the browser: a tanpura-style drone with a sanai-like melody in
Raga Bhoop, a tutari-like brass call when the gates open, and nagara drum hits. To use your own
**original or licensed** recordings, add `public/audio/sanai-loop.mp3`, `tutari.mp3` and `nagara.mp3`.
They take over automatically. Do not use copyrighted film or album tracks.

## Theatre.js camera authoring

Run `npm run dev` and open `/mr/?studio`. Scroll to a scene, move the **Camera** object, and keyframe
it. Export the project state from the studio and save it as `theatre/camera-state.json`. Any scene
you author overrides the default splines in `lib/cameraPaths.ts`.

## Performance and accessibility

- `detect-gpu` picks tier 1–3 (DPR, particle counts, post effects), and phones drop one tier.
  WebGL2-less devices and `prefers-reduced-motion` users get the 2D version with full content and RSVP.
- One persistent canvas. All shaders compile behind the loader, so no hitches mid-scroll.
  Petals and fireworks are GPU-only. The 3D stage is code-split from the first paint.
- Real HTML text (translatable, selectable, screen-reader friendly), a skip-to-RSVP link,
  keyboard-focusable controls, and alt text for the portrait.

## Project structure

```
app/[locale]/        page + layout (fonts, i18n, metadata) · app/page.tsx redirects / → /mr/
components/canvas/   StageCanvas (scene director + render-to-texture transitions), PostFX
components/scenes/   one file per 3D scene (FortDawn … Finale)
components/three/    reusable 3D pieces (flag, fort, petals, fireworks, diyas, arches…)
components/overlay/  DOM text per scene, RSVP form, wax seal, countdown, event cards
components/loader/   diya + Ganesh invocation + kalash progress loader
shaders/             GLSL: transition, flag, gold foil, mist, petals, antarpat, page curl, water, fireworks…
lib/                 timeline, scroll (Lenis↔GSAP), quality tiers, audio, calendar, Supabase, Theatre
supabase/            SQL migration (schema + RLS) and the rsvp-email edge function
invite.config.ts     ALL content
```

## Reverence note

Chhatrapati Shivaji Maharaj is depicted only as a still, painterly, respectful portrait. It is never
animated, distorted or used playfully. The included SVG is an original placeholder silhouette.
Replace it with a commissioned original painting (see `docs/BLENDER_ASSETS.md`).
