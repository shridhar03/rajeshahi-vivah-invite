# राजेशाही विवाह सोहळा: Storyboard & Component Architecture

A scroll-driven, single-canvas cinematic invitation. One persistent WebGL `<Canvas>` sits fixed
behind a tall DOM scroll track. Scroll progress (0 → 1) is mapped through a **scene timeline**:
each scene owns a scroll range, a camera path segment, an audio cue and a transition into the
next scene. DOM text overlays (crisp, accessible, translatable) are layered above the canvas and
choreographed with GSAP ScrollTrigger + SplitText.

---

## 1. Storyboard (scene by scene)

Durations are in "scroll screens" (1 screen = 100 svh). Total ≈ 24 screens. Each section's text is
pinned for (length − 1) screens; the last screen of every section is the shader transition.

| # | Scene | Scroll | Camera | Key visuals | Text / UI | Audio | Exit transition |
|---|-------|--------|--------|-------------|-----------|-------|-----------------|
| 0 | **Loader** | fixed overlay | n/a | A single diya flame (shader) grows; ॥ श्री गणेशाय नमः ॥ writes itself in gold ink (SVG stroke-dash); a kalash fills with liquid gold as assets load | "प्रवेश करा / Enter" button, language toggle; on `/i/[slug]`: "प्रिय [Guest]" | silent until tap → soft sanai pad fades in | Ink-bleed reveal (shader mask expands from the diya) |
| 1 | **The Fort at Dawn** | 0–2.5 | Crane up from valley floor through mist layers, slow push to fort | Layered Sahyadri ridges (procedural heightfield + fog), sunrise sky gradient, hill fort silhouette, Bhagwa Jaripatka flag (cloth-wave shader), god rays from the sun, drifting birds | "॥ राजेशाही विवाह सोहळा ॥", couple initials monogram in gold foil | wind, distant birds, sanai | Camera dives toward the gate; light flares |
| 2 | **Maha Darwaja** | 2.5–4.5 | Ground-level dolly to the gate; gates swing open; push through | Massive teak gates with iron spikes, bastions, torches; inside: corridor of rangoli floor and marigold torans | "स्वागतम् / Welcome", guest name if personalised | **tutari fanfare** on gate-open, nagara hit as camera passes threshold | Portal: archway becomes a render-target window into scene 3 |
| 3 | **आशीर्वाद: Blessing** | 4.5–6.5 | Very slow, steady dolly-in; **no** camera shake or playful motion; rack focus from diyas to the portrait | Serene darbar niche; a **still, painterly, reverent silhouette portrait of Chhatrapati Shivaji Maharaj** (original art, static plane, never animated), rows of diyas, saffron petals drifting slowly in front | "॥ जय भवानी ॥ जय शिवराय ॥", "छत्रपती शिवाजी महाराजांच्या कृपाशीर्वादाने…", Kuldaivat blessing line | sanai continues, one soft bell | Gold-ember burn dissolve |
| 4 | **The Royal Couple** | 6.5–9 | Locked-off frontal, slight dolly-zoom on the reveal | Antarpat silk curtain (vertex cloth shader with swastik/kalash motif) center-frame; it falls away; names embossed in gold foil (shimmer shader), Paithani peacock border frame, mundavalya pearl strands swaying | Groom & bride names, parents, gharane, cities; "शुभविवाह" | Mangalashtak-style melodic phrase (original), nagara on drop | Silk-curtain wipe |
| 5 | **The Royal Families** | 9–11 | Lateral truck across the darbar hall | Two thrones/banners, family crests; two parchment scrolls unroll (page-curl shader) | Both families: parents, grandparents, gharane, kuldaivat | soft tanpura drone | Camera pans into first palace arch |
| 6 | **सोहळे: Events** | 11–15.5 | Horizontal pinned scroll through a colonnade of palace arches, one per ceremony | Sakharpuda, Kelvan, Halad (turmeric particle burst), Mehendi, Seemant Pujan, Lagna, Reception; each arch tinted per event | Card per event: date, time, venue, dress code, map button, add-to-calendar | soft nagara tick per arch | Particle dissolve between arches; final arch opens to night sky |
| 7 | **मुहूर्त Countdown** | 15.5–17 | Top-down tilt onto a gold dial | Rotating astronomical/sundial dial (rings for days/hours/minutes, nakshatra ticks) | Live countdown, "शुभ मुहूर्त" date/time, Add to Calendar (.ics + Google) | ticking bell | Dial zooms into map |
| 8 | **Venue** | 17–18.5 | Oblique orbit over stylised 3D map | Low-poly terrain tile, venue pin (kalash-shaped), animated gold route line | Venue name/address, Google Map embed, "Get Directions" | ambient | Fade to parchment |
| 9 | **RSVP** | 18.5–20 | Static, parchment in front | "दरबारी निमंत्रण पत्र" parchment form | Name, phone, guests count, events attending, message; wax-seal stamp on submit | wax-seal thud, nagara | Ember burn |
| 10 | **Finale** | 20–22 | Pull back to wide fort at dusk | Fireworks over fort (GPU particles), petals rain, Bhagwa flag at full glory | "शुभमंगल सावधान", closing line from निमंत्रक, WhatsApp share | nagara crescendo, tutari | n/a |

### Reverence rules for Scene 3
- Portrait is a **static** textured plane: original painterly silhouette, warm rim light, never deformed, never particle-dissolved, never parallax-wobbled.
- Only the surroundings move (diya flicker, slow petals). Camera moves are slow linear dolly only.
- Placeholder art ships as a dignified SVG silhouette (profile with pagdi and jiretop outline) with painterly gradient; replace with a commissioned painting at `public/art/shivaji-portrait.webp`.

### Reduced-motion / low tier
`prefers-reduced-motion` or tier 0 GPU → no WebGL. An elegant 2D version: same DOM sections, CSS
gradients and SVG motifs, gentle GSAP fades only, all content and RSVP intact.

---

## 2. Component architecture

```
app/                          (static export for GitHub Pages: no server routes)
  page.tsx                      redirects / → /mr/ keeping ?g=
  [locale]/layout.tsx           fonts, next-intl provider, metadata (OG = public/og.jpg)
  [locale]/page.tsx             the invitation; ?g=<slug> personalises "प्रिय {name}"
invite.config.ts                ALL content (mr/en/hi), dates, venues, events, colours
i18n/                           next-intl routing + request config
messages/{mr,en,hi}.json        UI chrome strings
components/
  Experience.tsx                client root: quality tier, loader, canvas vs 2D fallback
  loader/Loader.tsx             diya, Ganesh invocation, kalash progress, Enter button
  canvas/
    StageCanvas.tsx             <Canvas>, postprocessing stack, scene switcher
    CameraRig.tsx               scroll → camera spline (Theatre.js sheet optional)
    PostFX.tsx                  Bloom, DOF, GodRays, Vignette, CA, Noise, ACES
    TransitionPass.tsx          render-to-texture dissolve between scenes
  scenes/
    FortDawn.tsx  MahaDarwaja.tsx  Blessing.tsx  RoyalCouple.tsx  RoyalFamilies.tsx
    EventsArches.tsx  MuhurtaDial.tsx  VenueMap.tsx  Finale.tsx
  three/                        reusable 3D pieces
    BhagwaFlag.tsx  Sahyadri.tsx  Diya.tsx  Petals.tsx  Fireworks.tsx  Antarpat.tsx
    GoldText.tsx  Arch.tsx  Mist.tsx
  overlay/                      DOM text sections per scene (accessible)
    Section*.tsx  Countdown.tsx  RSVPForm.tsx  WaxSeal.tsx  EventCard.tsx
  ui/  AudioToggle.tsx  LanguageToggle.tsx  ScrollProgress.tsx
  fallback/ Static2D.tsx        reduced-motion / low-tier experience
shaders/                        .glsl: dissolve, goldFoil, flagWave, water, fog, petals, flame, pageCurl
lib/
  scroll.ts                     Lenis + ScrollTrigger bridge, global progress store
  store.ts                      zustand: progress, activeScene, audioOn, tier
  timeline.ts                   scene ranges and helpers
  audio.ts                      Howler sprites + cues
  quality.ts                    detect-gpu → tier 0..3 → dpr, particles, postfx
  calendar.ts                   .ics (browser download) + Google Calendar URL builders
  supabaseClient.ts, rsvp.ts    anon-key client; zod-validated insert (RLS: insert-only)
  guests.ts                     ?g=slug → get_guest() RPC or invite.config.ts
supabase/migrations/0001_rsvp.sql   tables, RLS, policies, triggers
supabase/functions/rsvp-email       optional Resend confirmation email (DB webhook)
scripts/optimize-assets.mjs     gltf-transform: draco/meshopt + KTX2
docs/ BLENDER_ASSETS.md  STORYBOARD.md
```

### Data flow
1. `Lenis` drives scroll → `ScrollTrigger.update` → global `progress` in zustand (no React re-render per frame; read in `useFrame` via `getState()`).
2. `timeline.ts` maps progress → `{ sceneIndex, local t }`. Only the active scene and its neighbours are mounted (lazy `dynamic()` + `<Suspense>`), next scene's assets preloaded.
3. `TransitionPass` renders outgoing and incoming scenes to FBOs during overlap windows and blends with the per-transition shader (ember / silk / ink / portal).
4. Overlays read the same progress via ScrollTrigger for SplitText reveals.
5. Audio cues fire on scene enter (`audio.ts`), only after the Enter tap.

### Quality tiers (detect-gpu)
| Tier | DPR | Petals | PostFX | Shadows | Fallback |
|------|-----|--------|--------|---------|----------|
| 0 | n/a | n/a | n/a | n/a | 2D GSAP version |
| 1 (low Android) | 1 | 300 | Bloom + Vignette only | off | |
| 2 | 1.5 | 1200 | + GodRays, Noise | baked | |
| 3 | 2 | 4000 | + DOF, CA | baked | |

### Budgets
- Initial JS + fonts + loader < 4 MB; each scene's GLB ≤ 600 KB (Draco/Meshopt), textures KTX2.
- The project ships with procedural geometry everywhere so it runs with **zero** binary assets; drop GLBs into `public/models/` to upgrade each scene (see `BLENDER_ASSETS.md`).
