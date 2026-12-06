import sharp from "sharp";
import { FOODS, type FoodItem, type RGB } from "./foods";
import measuredRaw from "./measured-signatures.json";

/**
 * NutriSnap food recognition engine.
 *
 * A pretrained CNN is not required for this project. Instead the photo is
 * reduced to a compact visual signature:
 *
 *   1. the image is decoded, rotated upright and the central region of
 *      interest is cropped (that is where the plate normally sits),
 *   2. only "food like" pixels are kept — vivid, reasonably bright pixels —
 *      so plates, cutlery, shadows and table tops stop dominating,
 *   3. a weighted k-means pass over those pixels yields the dominant
 *      colours, plus mean saturation, mean brightness, an edge-energy texture
 *      descriptor and a colour-diversity measure,
 *   4. the signature is compared with the reference signature of every food in
 *      the database using a weighted nearest-neighbour distance (hue, RGB,
 *      saturation, brightness, texture, diversity).
 *
 * Reference signatures come from two sources:
 *   - `measured-signatures.json`: averages computed from real photographs of
 *     that food (the "training set"), produced by
 *     `scripts/build-signatures.mts`,
 *   - a hand-written dominant colour palette for the remaining foods, which is
 *     calibrated into the same colour space as real photos.
 *
 * The closest food wins; its distance becomes the confidence score and the
 * next three closest foods are reported as alternatives. The public interface
 * mirrors what a deep-learning model exposes, so `analyzeImageBuffer()` can be
 * swapped for a MobileNet / Food-101 classifier without touching the UI.
 */

export interface DominantColor {
  color: RGB;
  hex: string;
  weight: number;
}

export interface ImageFeatures {
  dominant: DominantColor[];
  /** 0 - 1 */
  saturation: number;
  /** 0 - 1 */
  brightness: number;
  /** 0 - 1 */
  texture: number;
  /** 0 - 1, how many different hues are present */
  diversity: number;
  width: number;
  height: number;
}

export interface Classification {
  food: FoodItem;
  distance: number;
  confidence: number;
}

interface MeasuredSignature {
  colors: RGB[];
  saturation: number;
  brightness: number;
  texture: number;
  diversity: number;
  samples?: number;
}

const MEASURED = measuredRaw as unknown as Record<string, MeasuredSignature>;

const MAX_RGB_DISTANCE = Math.sqrt(3 * 255 * 255);
const HUE_BINS = 12;
const SAMPLE = 64; // analysis resolution
const CLUSTERS = 4; // k-means clusters (top 3 become the dominant colours)
const TEXTURE_SCALE = 34; // mean luminance gradient that maps to texture = 1

/**
 * Hand written palettes describe "ideal" food colours while real photos are
 * lit and a little more saturated; these factors bring both into the same
 * colour space. They are only applied to the hand written palettes — measured
 * signatures are already in photo space.
 */
const SATURATION_CALIBRATION = 1.45;
const BRIGHTNESS_CALIBRATION = 1.08;

const toHex = (c: RGB) =>
  `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

export function rgbToHex(c: RGB) {
  return toHex(c);
}

function hsv(r: number, g: number, b: number) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const sat = max === 0 ? 0 : delta / max;
  let hue = 0;
  if (delta !== 0) {
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return { h: hue, s: sat, v: max / 255 };
}

function hsvToRgb(h: number, s: number, v: number): RGB {
  const c = v * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0;
  let g = 0;
  let b = 0;
  if (hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const m = v - c;
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

function calibrate(color: RGB): RGB {
  const c = hsv(color[0], color[1], color[2]);
  return hsvToRgb(
    c.h,
    Math.min(1, c.s * SATURATION_CALIBRATION),
    Math.min(1, c.v * BRIGHTNESS_CALIBRATION),
  );
}

interface FoodSignature {
  colors: RGB[];
  hue: number[];
  saturation: number;
  brightness: number;
  diversity: number;
  texture: number;
  source: "measured" | "palette";
}

const signatureCache = new Map<string, FoodSignature>();

function signatureOf(food: FoodItem): FoodSignature {
  const cached = signatureCache.get(food.key);
  if (cached) return cached;

  const measured = MEASURED[food.key];
  const colors = measured
    ? measured.colors.slice(0, 3)
    : food.palette.map(calibrate);

  const stats = colors.map((c) => hsv(c[0], c[1], c[2]));

  let diversity: number;
  if (measured) {
    diversity = measured.diversity;
  } else {
    const clusters: number[] = [];
    for (const s of stats) {
      const near = clusters.some((c) => Math.min(Math.abs(c - s.h), 360 - Math.abs(c - s.h)) < 32);
      if (!near) clusters.push(s.h);
    }
    diversity = clusters.length / stats.length;
  }

  const signature: FoodSignature = {
    colors,
    hue: stats.map((s) => s.h),
    saturation: measured ? measured.saturation : stats.reduce((sum, s) => sum + s.s, 0) / stats.length,
    brightness: measured ? measured.brightness : stats.reduce((sum, s) => sum + s.v, 0) / stats.length,
    diversity,
    texture: measured ? measured.texture : food.texture,
    source: measured ? "measured" : "palette",
  };
  signatureCache.set(food.key, signature);
  return signature;
}

export async function extractFeatures(buffer: Buffer): Promise<ImageFeatures> {
  const base = sharp(buffer).rotate();
  const meta = await base.metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;
  if (!width || !height) throw new Error("Could not read image dimensions");

  // Region of interest: the dish normally sits in the centre of the frame.
  const cw = Math.max(8, Math.round(width * 0.74));
  const ch = Math.max(8, Math.round(height * 0.74));
  const left = Math.max(0, Math.round((width - cw) / 2));
  const top = Math.max(0, Math.round((height - ch) / 2));

  const { data, info } = await sharp(buffer)
    .rotate()
    .extract({
      left,
      top,
      width: Math.min(cw, width - left),
      height: Math.min(ch, height - top),
    })
    .resize(SAMPLE, SAMPLE, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const channels = info.channels;
  const px = info.width;
  const py = info.height;
  const total = px * py;

  const sat = new Float32Array(total);
  const bri = new Float32Array(total);
  const hue = new Float32Array(total);
  const lum = new Float32Array(total);
  const keep = new Uint8Array(total);

  for (let i = 0; i < total; i++) {
    const o = i * channels;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const c = hsv(r, g, b);
    sat[i] = c.s;
    bri[i] = c.v;
    hue[i] = c.h;
    lum[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }

  const applyMask = (minSat: number, minBri: number) => {
    let count = 0;
    for (let i = 0; i < total; i++) {
      const ok = sat[i] >= minSat && bri[i] >= minBri ? 1 : 0;
      keep[i] = ok;
      count += ok;
    }
    return count;
  };

  let kept = applyMask(0.2, 0.2);
  if (kept < total * 0.08) kept = applyMask(0.09, 0.1); // dull / monochrome dishes
  if (kept < total * 0.04) {
    for (let i = 0; i < total; i++) keep[i] = 1;
    kept = total;
  }

  // ---- gather the kept pixels with their vividness weight ----------------
  const pr = new Float64Array(kept);
  const pg = new Float64Array(kept);
  const pb = new Float64Array(kept);
  const pw = new Float64Array(kept);
  const hueBins = new Float64Array(HUE_BINS);
  let weightSum = 0;
  let satSum = 0;
  let briSum = 0;
  let gradSum = 0;
  let gradCount = 0;
  let n = 0;

  for (let i = 0; i < total; i++) {
    if (!keep[i]) continue;
    const o = i * channels;
    // vivid, well lit pixels are far more likely to be the dish than its
    // surroundings (plates, shadows, table tops), so they get a bigger vote
    const weight = (0.25 + sat[i]) * (0.35 + 0.65 * bri[i]);
    pr[n] = data[o];
    pg[n] = data[o + 1];
    pb[n] = data[o + 2];
    pw[n] = weight;
    n++;

    weightSum += weight;
    satSum += sat[i] * weight;
    briSum += bri[i] * weight;
    hueBins[Math.min(HUE_BINS - 1, Math.floor((hue[i] / 360) * HUE_BINS))] += weight;

    const x = i % px;
    const y = (i / px) | 0;
    if (x + 1 < px && keep[i + 1]) {
      gradSum += Math.abs(lum[i] - lum[i + 1]);
      gradCount++;
    }
    if (y + 1 < py && keep[i + px]) {
      gradSum += Math.abs(lum[i] - lum[i + px]);
      gradCount++;
    }
  }

  const wTotal = weightSum || 1;
  const saturation = satSum / wTotal;
  const brightness = briSum / wTotal;
  const texture = Math.min(1, gradSum / (gradCount || 1) / TEXTURE_SCALE);

  const hueTotal = hueBins.reduce((sum, v) => sum + v, 0) || 1;
  const diversity = Math.min(1, hueBins.filter((v) => v / hueTotal >= 0.14).length / 3);

  // ---- weighted k-means over the kept pixels -----------------------------
  const k = Math.min(CLUSTERS, n);
  const seeds: number[] = [];
  const first = maxWeightIndex(pw, n);
  seeds.push(first);
  while (seeds.length < k) {
    let bestIdx = -1;
    let bestScore = -1;
    for (let i = 0; i < n; i += 2) {
      let nearest = Infinity;
      for (const s of seeds) {
        const d =
          (pr[i] - pr[s]) ** 2 + (pg[i] - pg[s]) ** 2 + (pb[i] - pb[s]) ** 2;
        if (d < nearest) nearest = d;
      }
      const score = nearest * pw[i];
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) break;
    seeds.push(bestIdx);
  }

  const centroids = seeds.map((s) => [pr[s], pg[s], pb[s]] as [number, number, number]);
  const assign = new Int32Array(n);

  for (let iter = 0; iter < 7; iter++) {
    const sum = centroids.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < n; i++) {
      let best = 0;
      let bestDist = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const d =
          (pr[i] - centroids[c][0]) ** 2 +
          (pg[i] - centroids[c][1]) ** 2 +
          (pb[i] - centroids[c][2]) ** 2;
        if (d < bestDist) {
          bestDist = d;
          best = c;
        }
      }
      assign[i] = best;
      const acc = sum[best];
      acc[0] += pr[i] * pw[i];
      acc[1] += pg[i] * pw[i];
      acc[2] += pb[i] * pw[i];
      acc[3] += pw[i];
    }
    for (let c = 0; c < centroids.length; c++) {
      if (sum[c][3] > 0) {
        centroids[c] = [sum[c][0] / sum[c][3], sum[c][1] / sum[c][3], sum[c][2] / sum[c][3]];
      }
    }
  }

  const clusterWeight = centroids.map(() => 0);
  for (let i = 0; i < n; i++) clusterWeight[assign[i]] += pw[i];
  const clusterTotal = clusterWeight.reduce((a, b) => a + b, 0) || 1;

  const dominant: DominantColor[] = centroids
    .map((color, index) => ({
      color: color.map((v) => Math.max(0, Math.min(255, v))) as RGB,
      weight: clusterWeight[index] / clusterTotal,
    }))
    .filter((entry) => entry.weight > 0.02)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3)
    .map((entry) => ({ ...entry, hex: toHex(entry.color) }));

  return { dominant, saturation, brightness, texture, diversity, width, height };
}

function maxWeightIndex(weights: Float64Array, n: number) {
  let best = 0;
  for (let i = 1; i < n; i++) if (weights[i] > weights[best]) best = i;
  return best;
}

const euclid = (a: RGB, b: RGB) =>
  Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);

const hueDiff = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

function distanceTo(features: ImageFeatures, food: FoodItem) {
  const ref = signatureOf(food);
  const imageHues = features.dominant.map((d) => hsv(d.color[0], d.color[1], d.color[2]).h);

  // hue — the most discriminative cue for food
  let hueFwd = 0;
  for (let i = 0; i < features.dominant.length; i++) {
    const best = Math.min(...ref.hue.map((h) => hueDiff(h, imageHues[i])));
    hueFwd += features.dominant[i].weight * (best / 180);
  }
  let hueBack = 0;
  for (const h of ref.hue) {
    hueBack += Math.min(...imageHues.map((ih) => hueDiff(h, ih))) / 180;
  }
  hueBack /= ref.hue.length || 1;
  const hueScore = hueFwd * 0.65 + hueBack * 0.35;

  // raw colour distance
  let rgbFwd = 0;
  for (const d of features.dominant) {
    const best = Math.min(...ref.colors.map((p) => euclid(d.color, p)));
    rgbFwd += d.weight * (best / MAX_RGB_DISTANCE);
  }
  let rgbBack = 0;
  for (const p of ref.colors) {
    rgbBack += Math.min(...features.dominant.map((d) => euclid(p, d.color))) / MAX_RGB_DISTANCE;
  }
  rgbBack /= ref.colors.length || 1;
  const rgbScore = rgbFwd * 0.6 + rgbBack * 0.4;

  const satDelta = Math.abs(features.saturation - ref.saturation);
  const briDelta = Math.abs(features.brightness - ref.brightness);
  const texDelta = Math.abs(features.texture - ref.texture);
  const divDelta = Math.abs(features.diversity - ref.diversity);

  const distance =
    hueScore * 0.55 +
    rgbScore * 0.22 +
    satDelta * 0.1 +
    briDelta * 0.12 +
    texDelta * 0.18 +
    divDelta * 0.15;

  return { distance, ref };
}

export function classify(features: ImageFeatures): Classification[] {
  const scored = FOODS.map((food) => ({ food, ...distanceTo(features, food) })).sort(
    (a, b) => a.distance - b.distance,
  );

  const best = scored[0]?.distance ?? 1;
  const second = scored[1]?.distance ?? best;

  return scored.map((entry, index) => {
    const margin = index === 0 ? second - best : 0;
    const confidence = Math.max(
      0.35,
      Math.min(0.96, 0.99 - entry.distance * 1.85 + margin * 1.1),
    );
    return { food: entry.food, distance: entry.distance, confidence };
  });
}

export async function analyzeImageBuffer(buffer: Buffer) {
  const features = await extractFeatures(buffer);
  const ranked = classify(features);
  const best = ranked[0] ?? { food: FOODS[0], distance: 1, confidence: 0.4 };

  return {
    features,
    prediction: {
      key: best.food.key,
      name: best.food.name,
      emoji: best.food.emoji,
      category: best.food.category,
      confidence: Number(best.confidence.toFixed(3)),
      distance: Number(best.distance.toFixed(3)),
      signatureSource: signatureOf(best.food).source,
    },
    alternatives: ranked.slice(1, 4).map((entry) => ({
      key: entry.food.key,
      name: entry.food.name,
      emoji: entry.food.emoji,
      category: entry.food.category,
      confidence: Number(entry.confidence.toFixed(3)),
      distance: Number(entry.distance.toFixed(3)),
    })),
  };
}
