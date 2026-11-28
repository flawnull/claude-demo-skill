#!/usr/bin/env node
// Usage: node flicker.mjs <film-dir>   (or: node flicker.mjs --video file.mp4)
// Reports frames where something vanishes for one frame (see lib/flicker.mjs). Writes build/flicker.md.
import { writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { args, filmDir } from "./_util.mjs";
import { dropouts } from "../lib/flicker.mjs";

const W = 480, H = 270;
export function flicker(dir, { video } = {}) {
  const input = video ? ["-i", video] : ["-framerate", "30", "-i", join(dir, "build", "frames", "f_%05d.png")];
  const r = spawnSync("ffmpeg", ["-v", "error", ...input, "-vf", `scale=${W}:${H}:flags=area,format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 2 ** 31 });
  if (r.status !== 0) throw new Error(`flicker: ffmpeg failed (${r.error?.code || r.signal || r.status}): ${r.stderr}`);
  const n = Math.floor(r.stdout.length / (W * H)), frames = [];
  for (let i = 0; i < n; i++) frames.push(r.stdout.subarray(i * W * H, (i + 1) * W * H));
  const fps = video ? null : JSON.parse(readFileSync(join(dir, "build", "film.json"), "utf8")).fps;
  const hits = dropouts(frames);
  const when = (f) => (fps ? `${(f / fps).toFixed(3)} s (frame ${f})` : `frame ${f}`);
  if (dir) writeFileSync(join(dir, "build", "flicker.md"), `# Flicker\n\n${hits.length ? hits.map((h) => `- ${when(h.frame)}: ${h.px} px`).join("\n") : "No single-frame dropouts."}\n`);
  console.log(`flicker: ${hits.length} single-frame dropouts in ${n} frames${hits.length ? ": " + hits.slice(0, 8).map((h) => when(h.frame)).join(", ") : ""}`);
  return hits;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = args();
  try { process.exit(flicker(a.video ? null : filmDir(a), { video: a.video }).length ? 2 : 0); }
  catch (e) { console.error(e.message); process.exit(1); }
}
