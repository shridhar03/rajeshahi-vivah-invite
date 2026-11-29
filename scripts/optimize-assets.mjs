#!/usr/bin/env node
/**
 * Asset pipeline: Blender exports (assets-src/*.glb) → public/models/*.glb
 *   • dedup, prune, weld, resample animations
 *   • Draco OR Meshopt geometry compression (Meshopt default: faster decode on phones)
 *   • textures → KTX2 (UASTC for normal maps, ETC1S for colour) via toktx
 *
 * Requirements: npm i (installs @gltf-transform/cli) and KTX-Software's `toktx` on PATH
 * (https://github.com/KhronosGroup/KTX-Software/releases) for the KTX2 step.
 *
 * Usage:  npm run assets:optimize            (meshopt)
 *         npm run assets:optimize -- --draco (draco)
 */
import { execFileSync } from "node:child_process";
import { readdirSync, mkdirSync, existsSync } from "node:fs";
import { join, basename } from "node:path";

const SRC = "assets-src";
const OUT = "public/models";
const useDraco = process.argv.includes("--draco");
const cli = join("node_modules", ".bin", process.platform === "win32" ? "gltf-transform.cmd" : "gltf-transform");
const run = (...args) => { console.log("›", "gltf-transform", args.join(" ")); execFileSync(cli, args, { stdio: "inherit" }); };
const hasToktx = (() => { try { execFileSync("toktx", ["--version"], { stdio: "ignore" }); return true; } catch { return false; } })();

if (!existsSync(SRC)) { console.error(`No ${SRC}/ folder. Export your Blender scenes there as .glb.`); process.exit(1); }
mkdirSync(OUT, { recursive: true });

for (const f of readdirSync(SRC).filter((x) => x.endsWith(".glb"))) {
  const name = basename(f, ".glb");
  const tmp1 = join(OUT, `${name}.tmp1.glb`), tmp2 = join(OUT, `${name}.tmp2.glb`), out = join(OUT, `${name}.glb`);
  run("dedup", join(SRC, f), tmp1);
  run("prune", tmp1, tmp1);
  run("weld", tmp1, tmp1);
  run("resample", tmp1, tmp1);
  if (hasToktx) {
    run("uastc", tmp1, tmp2, "--slots", "{normalTexture,occlusionTexture,metallicRoughnessTexture}", "--level", "2", "--rdo", "--zstd", "18");
    run("etc1s", tmp2, tmp2, "--quality", "160");
  } else {
    console.warn("! toktx not found: skipping KTX2 (textures resized to 1024 webp instead)");
    run("resize", tmp1, tmp2, "--width", "1024", "--height", "1024");
    run("webp", tmp2, tmp2);
  }
  if (useDraco) run("draco", tmp2, out, "--method", "edgebreaker");
  else run("meshopt", tmp2, out, "--level", "medium");
  for (const t of [tmp1, tmp2]) try { execFileSync(process.platform === "win32" ? "del" : "rm", [t]); } catch {}
  console.log(`✓ ${out}`);
}
