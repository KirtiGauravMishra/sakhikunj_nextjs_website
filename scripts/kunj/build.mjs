// Turns one picture of a kunj into a layered 3D scene for the website.
//   node build.mjs <picture> <out dir> [near,middle cut, or auto] [top]
// `top` (0..1 from the top) keeps the near layer below a line, for pictures where the arch is as close as the stone.
// Needs @huggingface/transformers and sharp, plus LaMa (Carve/LaMa-ONNX lama_fp32.onnx) at $LAMA. Both models are Apache-2.0.
// 1. estimates depth  2. cuts near, middle and far layers  3. paints in what each layer was hiding
import { AutoModel, Tensor } from "@huggingface/transformers";
import ort from "onnxruntime-node";
import sharp from "sharp";
import { autoCuts } from "./cut.mjs";
import { mkdirSync } from "node:fs";
const [, , src, out, cuts = "auto", top = "0"] = process.argv;
mkdirSync(out, { recursive: true });
const size = await sharp(src).metadata(), tall = size.height > size.width;
const W = tall ? 1152 : 2048, H = tall ? 2048 : 1152, N = W * H;
const rgb = await sharp(src).removeAlpha().resize(W, H, { fit: "cover" }).raw().toBuffer();

async function depthOf(buf) {
  const w = tall ? 658 : 1176, h = tall ? 1176 : 658, d = await sharp(buf, { raw: { width: W, height: H, channels: 3 } }).resize(w, h, { fit: "fill" }).raw().toBuffer();
  const f = new Float32Array(3 * w * h), m = [0.485, 0.456, 0.406], s = [0.229, 0.224, 0.225];
  for (let i = 0; i < w * h; i++) for (let c = 0; c < 3; c++) f[c * w * h + i] = (d[i * 3 + c] / 255 - m[c]) / s[c];
  const net = await AutoModel.from_pretrained("onnx-community/depth-anything-v2-small", { dtype: "fp32" });
  const { predicted_depth: p } = await net({ pixel_values: new Tensor("float32", f, [1, 3, h, w]) });
  const a = p.data, sorted = Float32Array.from(a).sort(), lo = sorted[Math.floor(a.length * 0.002)], hi = sorted[Math.floor(a.length * 0.998)];
  const u16 = new Uint16Array(w * h); for (let i = 0; i < u16.length; i++) u16[i] = Math.min(1, Math.max(0, (a[i] - lo) / (hi - lo))) * 65535;
  const [ph, pw] = p.dims.slice(-2);
  const up = await sharp(u16, { raw: { width: pw, height: ph, channels: 1 } }).resize(W, H, { fit: "fill", kernel: "cubic" }).toColourspace("grey16").raw({ depth: "ushort" }).toBuffer();
  const v = new Uint16Array(up.buffer, up.byteOffset, N); return Float32Array.from(v, (x) => x / 65535);
}
/** Fills unknown pixels (weight 0) smoothly from the known ones around them. */
function pushPull(data, weight, w, h, ch) {
  if (w <= 2 || h <= 2) { const o = new Float32Array(data.length), s = new Float32Array(ch); let ws = 1e-6; for (let i = 0; i < w * h; i++) { ws += weight[i]; for (let c = 0; c < ch; c++) s[c] += data[i * ch + c] * weight[i]; } for (let i = 0; i < w * h; i++) for (let c = 0; c < ch; c++) o[i * ch + c] = weight[i] > 0 ? data[i * ch + c] : s[c] / ws; return o; }
  const w2 = (w + 1) >> 1, h2 = (h + 1) >> 1, d2 = new Float32Array(w2 * h2 * ch), k2 = new Float32Array(w2 * h2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, j = (y >> 1) * w2 + (x >> 1), k = weight[i]; k2[j] += k; for (let c = 0; c < ch; c++) d2[j * ch + c] += data[i * ch + c] * k; }
  for (let j = 0; j < w2 * h2; j++) if (k2[j] > 0) { for (let c = 0; c < ch; c++) d2[j * ch + c] /= k2[j]; k2[j] = Math.min(1, k2[j]); }
  const low = pushPull(d2, k2, w2, h2, ch), o = new Float32Array(data.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, k = Math.min(1, weight[i]), fx = Math.max(0, Math.min(w2 - 1.001, x / 2 - 0.25)), fy = Math.max(0, Math.min(h2 - 1.001, y / 2 - 0.25)), x0 = fx | 0, y0 = fy | 0, a = fx - x0, b = fy - y0, x1 = Math.min(w2 - 1, x0 + 1), y1 = Math.min(h2 - 1, y0 + 1);
    for (let c = 0; c < ch; c++) { const v = (low[(y0 * w2 + x0) * ch + c] * (1 - a) + low[(y0 * w2 + x1) * ch + c] * a) * (1 - b) + (low[(y1 * w2 + x0) * ch + c] * (1 - a) + low[(y1 * w2 + x1) * ch + c] * a) * b; o[i * ch + c] = data[i * ch + c] * k + v * (1 - k); }
  }
  return o;
}
const blur = async (f, s) => { const b = await sharp(Buffer.from(Uint8Array.from(f, (v) => Math.round(Math.min(1, Math.max(0, v)) * 255))), { raw: { width: W, height: H, channels: 1 } }).blur(s).toColourspace("b-w").raw().toBuffer(); return Float32Array.from(b, (v) => v / 255); };
const lama = await ort.InferenceSession.create(process.env.LAMA ?? "lama.onnx");
async function inpaint(img, hole) {
  const S = 512, small = await sharp(img, { raw: { width: W, height: H, channels: 3 } }).resize(S, S, { fit: "fill" }).raw().toBuffer();
  const mk = await sharp(Buffer.from(Uint8Array.from(hole, (v) => (v > 0 ? 255 : 0))), { raw: { width: W, height: H, channels: 1 } }).resize(S, S, { fit: "fill" }).toColourspace("b-w").raw().toBuffer();
  const a = new Float32Array(3 * S * S), m = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) { m[i] = mk[i] > 8 ? 1 : 0; for (let c = 0; c < 3; c++) a[c * S * S + i] = small[i * 3 + c] / 255; }
  const r = (await lama.run({ image: new ort.Tensor("float32", a, [1, 3, S, S]), mask: new ort.Tensor("float32", m, [1, 1, S, S]) })).output.data;
  let top = 0; for (let i = 0; i < 999; i++) top = Math.max(top, r[i * 7]); const k = top <= 1.5 ? 255 : 1, o = Buffer.alloc(3 * S * S);
  for (let i = 0; i < S * S; i++) for (let c = 0; c < 3; c++) o[i * 3 + c] = Math.min(255, Math.max(0, r[c * S * S + i] * k));
  return sharp(o, { raw: { width: S, height: S, channels: 3 } }).resize(W, H, { fit: "fill", kernel: "cubic" }).raw().toBuffer();
}

let img = rgb, D = await depthOf(rgb);
const T = cuts === "auto" ? autoCuts(D, W, H) : cuts.split(",").map(Number);
console.log("cuts", T.join(","));
const above = (i) => Math.max(0, +top - ((i / W) | 0) / H) * 8;
const DW = W / 4, DH = H / 4, packed = Buffer.alloc(DW * DH * 3), names = ["near", "mid", "far"];
for (let k = 0; k < 3; k++) {
  const t = T[k], full = D;
  if (!k && +top) D = D.map((d, i) => (above(i) ? Math.min(d, Math.max(t - 0.05, d - above(i))) : d));
  let a = null, depth = D;
  if (k < 2) {
    a = Float32Array.from(D, (d) => { const x = Math.min(1, Math.max(0, (d - t + 0.015) / 0.03)); return x * x * (3 - 2 * x); });
    depth = pushPull(D, Float32Array.from(D, (d) => (d > t + 0.015 ? 1 : 0)), W, H, 1);
    const solid = pushPull(Float32Array.from(img), Float32Array.from(D, (d) => (d > t + 0.012 ? 1 : 0)), W, H, 3);
    const o = Buffer.alloc(N * 4); for (let i = 0; i < N; i++) { for (let c = 0; c < 3; c++) o[i * 4 + c] = solid[i * 3 + c]; o[i * 4 + 3] = a[i] * 255; }
    for (const [w, s] of [[W, ""], [tall ? 864 : 1280, "-s"]]) await sharp(o, { raw: { width: W, height: H, channels: 4 } }).resize(w).webp({ quality: 82, alphaQuality: 85, exact: true }).toFile(`${out}/${names[k]}${s}.webp`);
    const wide = await blur(Float32Array.from(D, (d) => (d > t - 0.03 ? 1 : 0)), 9), hole = Float32Array.from(wide, (v) => (v > 0.03 ? 1 : 0)), fill = await inpaint(img, hole), soft = await blur(hole, 3), next = Buffer.alloc(N * 3);
    for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) next[i * 3 + c] = fill[i * 3 + c] * soft[i] + img[i * 3 + c] * (1 - soft[i]);
    D = pushPull(full, Float32Array.from(hole, (v) => 1 - v), W, H, 1).map((d) => Math.min(d, t)); img = next;
  } else for (const [w, s] of [[W, ""], [tall ? 864 : 1280, "-s"]]) await sharp(img, { raw: { width: W, height: H, channels: 3 } }).resize(w).webp({ quality: 80 }).toFile(`${out}/far${s}.webp`);
  // Depth is kept soft and pushed past each outline, so leaves and rims bend as one piece instead of tearing.
  let small = new Float32Array(DW * DH);
  for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) { let m = 0, inside = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const p = (y * 4 + j) * W + x * 4 + i; m += depth[p]; if (a && a[p] > 0.5) inside++; } small[y * DW + x] = a && !inside ? -1 : m / 16; }
  if (a) {
    const R = 5, g = new Float32Array(small.length);
    for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) { let m = -1; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R + 1) m = Math.max(m, small[Math.min(DH - 1, Math.max(0, y + j)) * DW + Math.min(DW - 1, Math.max(0, x + i))]); g[y * DW + x] = m; }
    small = pushPull(g.map((v) => Math.max(0, v)), g.map((v) => (v < 0 ? 0 : 1)), DW, DH, 1);
  }
  const eased = await sharp(Buffer.from(Uint8Array.from(small, (v) => v * 255)), { raw: { width: DW, height: DH, channels: 1 } }).blur(a ? 7 : 4).toColourspace("b-w").raw().toBuffer();
  for (let i = 0; i < DW * DH; i++) packed[i * 3 + k] = eased[i];
  console.log(names[k], a ? ((a.reduce((x, y) => x + y, 0) / N) * 100).toFixed(1) + "%" : "");
}
await sharp(packed, { raw: { width: DW, height: DH, channels: 3 } }).png({ compressionLevel: 9 }).toFile(`${out}/depth.png`);
await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 80 }).toFile(`${out}/photo.webp`);
await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).resize(1200, 630, { position: "attention" }).jpeg({ quality: 82 }).toFile(`${out}/og.jpg`);
