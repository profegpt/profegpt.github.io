#!/usr/bin/env node
/**
 * Paints Profe's illustrations in oil.
 *
 *   npm i --no-save sharp && node scripts/oil-paint.mjs
 *
 * Reads every drawing in public/assets/art/*.svg (made by scripts/draw-art.py)
 * and writes a painted copy beside it as .webp, which is what the site shows.
 * The SVGs stay the source: change a drawing there, then run this again.
 *
 * For each drawing:
 *   1. Render it larger than it is shown.
 *   2. Wobble the edges a little, as a brush would (a smooth noise field moves
 *      each pixel by a pixel or two).
 *   3. Kuwahara filter: every pixel takes the colour of the calmest of the four
 *      squares around it, which rounds corners into dabs of paint.
 *   4. Brush strokes: noise smeared along a slowly turning direction field
 *      (line integral convolution), lit from the top left, so flat colour gets
 *      the ridges of thick paint, plus a slight change of tone from stroke to
 *      stroke.
 *
 * The noise is seeded by the picture's country (es, fr, ...), so a landmark
 * and its food, which sit on the same canvas, are painted with the same
 * strokes and still line up. Standard library plus sharp; deterministic.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ART = path.join(ROOT, 'public/assets/art');
const require = createRequire(import.meta.url);
let sharp;
try { sharp = require('sharp'); } catch {
  sharp = require(process.env.SHARP || 'sharp');
}

/** Pixel width each drawing is painted at: about twice its largest size on screen. */
function widthFor(name) {
  if (name === 'logo') return 128;
  if (/^(es|fr|it|de|nl|pt)$/.test(name)) return 1120;
  if (/^mascot/.test(name)) return 1000;
  if (/-(landmark|food)$/.test(name)) return 560;
  return 320; // the page and feature pictures
}

// --- deterministic noise -----------------------------------------------------

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Smooth value noise on a w x h grid, features about `cell` pixels across, -1..1. */
function valueNoise(w, h, cell, random) {
  const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2;
  const grid = new Float32Array(gw * gh).map(() => random() * 2 - 1);
  const out = new Float32Array(w * h);
  const fade = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < h; y += 1) {
    const gy = y / cell, y0 = Math.floor(gy), fy = fade(gy - y0);
    for (let x = 0; x < w; x += 1) {
      const gx = x / cell, x0 = Math.floor(gx), fx = fade(gx - x0);
      const a = grid[y0 * gw + x0], b = grid[y0 * gw + x0 + 1];
      const c = grid[(y0 + 1) * gw + x0], d = grid[(y0 + 1) * gw + x0 + 1];
      out[y * w + x] = (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
    }
  }
  return out;
}

// --- the steps ---------------------------------------------------------------

/** Bilinear sample of a premultiplied RGBA float image. */
function sample(src, w, h, x, y, out, o) {
  x = Math.max(0, Math.min(w - 1.001, x)); y = Math.max(0, Math.min(h - 1.001, y));
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const i00 = (y0 * w + x0) * 4, i10 = i00 + 4, i01 = i00 + w * 4, i11 = i01 + 4;
  for (let k = 0; k < 4; k += 1) {
    const top = src[i00 + k] + (src[i10 + k] - src[i00 + k]) * fx;
    const bottom = src[i01 + k] + (src[i11 + k] - src[i01 + k]) * fx;
    out[o + k] = top + (bottom - top) * fy;
  }
}

function wobble(img, w, h, random) {
  const amount = Math.max(1, w / 260);
  const nx = valueNoise(w, h, w / 18, random), ny = valueNoise(w, h, w / 18, random);
  const out = new Float32Array(img.length);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = y * w + x;
      sample(img, w, h, x + nx[i] * amount, y + ny[i] * amount, out, i * 4);
    }
  }
  return out;
}

/** Kuwahara on premultiplied RGBA, with summed-area tables so each pixel costs the same. */
function kuwahara(img, w, h, r) {
  const W = w + 1;
  const tables = Array.from({ length: 6 }, () => new Float64Array(W * (h + 1)));
  const [sR, sG, sB, sA, sL, sL2] = tables;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4, j = (y + 1) * W + (x + 1);
      const R = img[i], G = img[i + 1], B = img[i + 2], A = img[i + 3];
      const L = 0.299 * R + 0.587 * G + 0.114 * B + 0.5 * A;
      const vals = [R, G, B, A, L, L * L];
      for (let t = 0; t < 6; t += 1) {
        tables[t][j] = vals[t] + tables[t][j - 1] + tables[t][j - W] - tables[t][j - W - 1];
      }
    }
  }
  const box = (t, x0, y0, x1, y1) => t[(y1 + 1) * W + (x1 + 1)] - t[y0 * W + (x1 + 1)] - t[(y1 + 1) * W + x0] + t[y0 * W + x0];
  const out = new Float32Array(img.length);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      let best = Infinity, pick = null;
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const x0 = Math.max(0, dx < 0 ? x - r : x), x1 = Math.min(w - 1, dx < 0 ? x : x + r);
        const y0 = Math.max(0, dy < 0 ? y - r : y), y1 = Math.min(h - 1, dy < 0 ? y : y + r);
        const n = (x1 - x0 + 1) * (y1 - y0 + 1);
        const mean = box(sL, x0, y0, x1, y1) / n;
        const variance = box(sL2, x0, y0, x1, y1) / n - mean * mean;
        if (variance < best) { best = variance; pick = [x0, y0, x1, y1, n]; }
      }
      const [x0, y0, x1, y1, n] = pick, o = (y * w + x) * 4;
      out[o] = box(sR, x0, y0, x1, y1) / n;
      out[o + 1] = box(sG, x0, y0, x1, y1) / n;
      out[o + 2] = box(sB, x0, y0, x1, y1) / n;
      out[o + 3] = box(sA, x0, y0, x1, y1) / n;
    }
  }
  return out;
}

/** Noise smeared along a turning direction field: the grain of brush strokes, 0..1. */
function strokes(w, h, random) {
  // coarse grain, so each stroke is a few pixels wide like a bristle brush, not a hairline
  const white = valueNoise(w, h, Math.max(2, w / 260), random).map((v) => v * 0.5 + 0.5);
  const turn = valueNoise(w, h, w / 5, random);
  const length = Math.max(6, Math.round(w / 28));
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const angle = 0.6 + turn[y * w + x] * 1.4;
      const cx = Math.cos(angle), cy = Math.sin(angle);
      let sum = 0, n = 0;
      for (let s = -length; s <= length; s += 1) {
        const px = Math.round(x + cx * s), py = Math.round(y + cy * s);
        if (px < 0 || py < 0 || px >= w || py >= h) continue;
        sum += white[py * w + px]; n += 1;
      }
      out[y * w + x] = sum / n;
    }
  }
  // stretch to 0..1
  let lo = Infinity, hi = -Infinity;
  for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; }
  for (let i = 0; i < out.length; i += 1) out[i] = (out[i] - lo) / (hi - lo || 1);
  return out;
}

function impasto(img, w, h, grain, tone) {
  const out = new Float32Array(img.length);
  const ridge = 1.5, variation = 0.06;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = y * w + x, o = i * 4;
      const a = img[o + 3];
      // light from the top left on the ridges of the paint
      const gx = grain[y * w + Math.min(w - 1, x + 1)] - grain[y * w + Math.max(0, x - 1)];
      const gy = grain[Math.min(h - 1, y + 1) * w + x] - grain[Math.max(0, y - 1) * w + x];
      const light = 1 + (-gx - gy) * ridge * 0.5 + tone[i] * variation;
      for (let k = 0; k < 3; k += 1) out[o + k] = Math.max(0, Math.min(a, img[o + k] * light));
      out[o + 3] = a;
    }
  }
  return out;
}

// --- run ---------------------------------------------------------------------

// Lettering (the speech bubbles' words) stays crisp: it is painted out of the picture and laid back on top.
const withStyle = (svg, css) => svg.replace(/<svg\b[^>]*>/, (open) => `${open}<style>${css}</style>`);

async function paint(file) {
  const name = path.basename(file, '.svg');
  const width = widthFor(name);
  const source = fs.readFileSync(file, 'utf8');
  const lettered = /<text\b/.test(source);
  const picture = Buffer.from(lettered ? withStyle(source, 'text{visibility:hidden}') : source);
  const { data, info } = await sharp(picture, { density: 384 })
    .resize({ width, kernel: 'lanczos3' })
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  // premultiplied floats, 0..1
  let img = new Float32Array(w * h * 4);
  for (let i = 0; i < w * h; i += 1) {
    const a = data[i * 4 + 3] / 255;
    for (let k = 0; k < 3; k += 1) img[i * 4 + k] = (data[i * 4 + k] / 255) * a;
    img[i * 4 + 3] = a;
  }
  const seed = hash(name.split('-')[0]);
  img = wobble(img, w, h, rng(seed));
  img = kuwahara(img, w, h, Math.max(2, Math.round(w / 110)));
  img = impasto(img, w, h, strokes(w, h, rng(seed + 1)), valueNoise(w, h, w / 14, rng(seed + 2)));
  const outBytes = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i += 1) {
    const a = img[i * 4 + 3];
    for (let k = 0; k < 3; k += 1) outBytes[i * 4 + k] = a > 0.001 ? Math.round(Math.min(1, img[i * 4 + k] / a) * 255) : 0;
    outBytes[i * 4 + 3] = Math.round(Math.min(1, a) * 255);
  }
  const out = path.join(ART, `${name}.webp`);
  let painted = sharp(outBytes, { raw: { width: w, height: h, channels: 4 } });
  if (lettered) {
    const words = await sharp(Buffer.from(withStyle(source, 'svg *{visibility:hidden} text,text *{visibility:visible}')), { density: 384 })
      .resize({ width: w, height: h, kernel: 'lanczos3' }).png().toBuffer();
    painted = sharp(await painted.png().toBuffer()).composite([{ input: words }]);
  }
  await painted.webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(out);
  return `${name}.webp ${w}x${h} ${(fs.statSync(out).size / 1024).toFixed(0)} KB`;
}

const only = process.argv.slice(2);
const files = fs.readdirSync(ART).filter((f) => f.endsWith('.svg') && (!only.length || only.includes(path.basename(f, '.svg'))));
for (const f of files) console.log(await paint(path.join(ART, f)));
