# Blender asset spec

The site ships with **procedural stand-ins for every asset**, so it works with zero binary files.
Each GLB below upgrades one scene. Model in Blender, export **glTF Binary (.glb)** into
`assets-src/`, then run `npm run assets:optimize` (Meshopt or Draco + KTX2). Load the result
with `useGLTF('/models/<name>.glb')` (wrap the path with `asset()` from `lib/paths.ts`) in the
scene component, replacing the procedural mesh.

## Global rules

| Rule | Value |
|---|---|
| Units / scale | 1 unit = 1 metre, +Y up, objects face +Z (toward camera) |
| Export | glTF Binary, +Y up, apply modifiers, no cameras/lights, materials: Principled BSDF only |
| Triangle budget, whole page | ≤ 250k tris visible at once on tier 3, ≤ 90k on tier 1 |
| Download budget | each scene GLB ≤ 600 KB after compression; first paint < 4 MB total |
| Textures | power-of-two; KTX2 (ETC1S for albedo/emissive, UASTC for normal/ORM) |
| Lighting | bake AO + warm sunrise bounce into a lightmap (UV2, `lightMap` slot); no realtime shadows |
| Materials | pack Occlusion/Roughness/Metallic into one ORM texture; share atlases across props |
| LODs | for anything > 20k tris provide `_LOD1` at ~35% (selected on tier 1) |
| Naming | `SM_<object>` meshes, `M_<material>`, `T_<material>_<map>` textures |
| Originality | every model and texture must be original work (no store/rip assets of real forts or artworks) |

## Asset list

| File | Scene | Contents | Tris (LOD0 / LOD1) | Textures | Notes |
|---|---|---|---|---|---|
| `fort.glb` | 1, 10 | Hill fort on basalt scarp: curtain walls, 8 round bastions (buruj) with merlons, balekilla, flagpole socket (`EMPTY_flag`) | 60k / 20k | 2048² albedo atlas, 2048² normal, 1024² ORM, 2048² lightmap | Silhouette must read against sunrise: strong roofline. Leave the flag out; the cloth shader flag mounts at `EMPTY_flag`. |
| `sahyadri_ridges.glb` | 1, 10 | 4–6 layered ridge strips, flat-topped mesas, scarps | 30k total | vertex colour only | Separate objects per layer so fog/colour can be tinted per layer. |
| `maha_darwaja.glb` | 2 | Gateway wall with pointed arch, 2 bastions, separate `SM_GateLeft` / `SM_GateRight` (pivot at hinge), iron spikes, iron bands | 45k / 15k | 2048² teak + iron atlas, normal, ORM, lightmap | Gate pivots must sit exactly on the hinge axis; leaves rotate on Y. |
| `corridor.glb` | 2 | Stone corridor walls, niches, mashal (torch) brackets (`EMPTY_torch_*`) | 25k | 1024² stone atlas + lightmap | Flames are shader billboards spawned at the `EMPTY_torch_*` empties. |
| `darbar_niche.glb` | 3 | Carved niche/arch frame, sill, pillars, floor | 35k / 12k | 2048² carved wood/gold atlas, normal, ORM | Portrait is a separate flat plane, **never** part of this mesh. Keep the frame calm and symmetrical. |
| `diya.glb` | 0, 3, 9 | Single clay diya (lathe), wick tip `EMPTY_flame` | 600 | 512² albedo + normal | Instanced up to 60× (InstancedMesh). |
| `kalash.glb` | 0, 8 | Brass kalash with mango leaves and coconut | 4k | 1024² brass ORM + albedo | Used as the venue pin; pivot at the base. |
| `antarpat_frame.glb` | 4 | Gold frame with Paithani peacock/lotus border relief | 20k | 2048² gold normal + ORM | The antarpat cloth itself stays procedural (vertex shader). |
| `mundavalya.glb` | 4 | Pearl strands (one strand, instanced) | 1.2k per strand | none (shader pearl) | Pivot at the top bead so sway rotates naturally. |
| `darbar_hall.glb` | 5 | Hall floor, back wall, pillar row, chandelier hooks | 50k / 18k | 2048² atlas + lightmap | Marble floor uses a low roughness ORM for reflections of the diyas. |
| `throne.glb` | 5 | Royal gaadi/throne with cushion and bolsters | 15k | 1024² gold + velvet atlas | Two instances, tinted saffron and green by material colour. |
| `scroll.glb` | 5 | Parchment roller ends (2 knobs + rod) | 2k | 512² gold | Paper is procedural (page-curl shader). |
| `palace_arch.glb` | 6 | Cusped (multifoil) arch module, tiles seamlessly at 10 m | 8k | 1024² stone + gold trim atlas, lightmap | Instanced ×7; pivot at base centre. |
| `toran.glb` | 2, 6 | Marigold + mango-leaf toran segment | 3k | 512² atlas | Instanced along catenary curves. |
| `muhurta_dial.glb` | 7 | Astronomical dial: 3 concentric rings (separate objects `SM_RingDays/Hours/Minutes`), sun centre, gnomon, nakshatra glyph plate | 25k | 2048² gold normal + ORM | Each ring's pivot at the dial centre; rotated on Z by code. |
| `venue_tile.glb` | 8 | Low-poly terrain tile around the venue, river ribbon, landmarks, trees | 40k | vertex colour + 1024² lightmap | River gets the water shader: keep it a separate object named `SM_River` with 0..1 UVs along the flow. |
| `rsvp_chamber.glb` | 9 | Small candle-lit chamber, arch and floor | 15k | 1024² atlas + lightmap | Kept dim; form is DOM. |

## HDRI

`public/textures/sunrise_2k.hdr` (optional, ≤ 2 MB): warm sunrise HDRI used with
`<Environment files={asset('/textures/sunrise_2k.hdr')} />` for reflections on gold. Must be
self-shot or CC0. Convert to `.ktx2`/`.exr` 1k for tier 1.

## Portrait of Chhatrapati Shivaji Maharaj

Commission an **original** painting from an artist. It should be a still, dignified, painterly
portrait or silhouette. Export it at 1200×1600 as `public/art/shivaji-portrait.webp` (≤ 250 KB)
and set `invite.assets.portrait`. It is shown on a static, unlit plane: no animation, no
deformation, no dissolve effects.
