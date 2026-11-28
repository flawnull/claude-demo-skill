// Finds single-frame dropouts: a word, the cursor or an image missing for one frame. Frame b is flagged where it
// differs from both neighbours while the two frames on each side are still and agree with each other. Moving
// content (camera moves, counters, particles) flags many frames in a row, so only lone hits are reported.
// Frames are small greyscale buffers (480x270 is enough) of equal size.
export function dropouts(frames, { diff = 40, still = 6, minPx = 12 } = {}) {
  const hits = [];
  for (let i = 2; i < frames.length - 2; i++) {
    const p0 = frames[i - 2], a = frames[i - 1], b = frames[i], c = frames[i + 1], p4 = frames[i + 2];
    let n = 0;
    for (let k = 0; k < b.length; k++) {
      if (Math.abs(p0[k] - a[k]) < still && Math.abs(a[k] - c[k]) < still && Math.abs(c[k] - p4[k]) < still &&
          Math.abs(b[k] - a[k]) > diff && Math.abs(b[k] - c[k]) > diff) n++;
    }
    if (n > minPx) hits.push({ frame: i, px: n });
  }
  const at = new Set(hits.map((h) => h.frame));
  return hits.filter((h) => ![-2, -1, 1, 2].some((d) => at.has(h.frame + d)));
}
