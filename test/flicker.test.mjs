import { test } from "node:test";
import assert from "node:assert/strict";
import { dropouts } from "../lib/flicker.mjs";

const W = 40, H = 20;
const frame = (fn) => { const f = new Uint8Array(W * H).fill(250); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fn(x, y)) f[y * W + x] = 20; return f; };
const word = (x, y) => x >= 10 && x < 30 && y >= 8 && y < 12;

test("a word missing for one frame is reported", () => {
  const frames = Array.from({ length: 9 }, (_, i) => frame((x, y) => i !== 4 && word(x, y)));
  assert.deepEqual(dropouts(frames).map((h) => h.frame), [4]);
});

test("steady motion is not reported", () => {
  const frames = Array.from({ length: 12 }, (_, i) => frame((x, y) => x >= i * 3 && x < i * 3 + 2 && y >= 2 && y < 18));
  assert.equal(dropouts(frames).length, 0);
});

test("a still film is clean", () => {
  const frames = Array.from({ length: 6 }, () => frame(word));
  assert.equal(dropouts(frames).length, 0);
});
