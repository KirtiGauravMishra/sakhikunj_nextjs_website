/** Picks the two depths to cut at: where the outline follows real edges, such as a trunk against the sky, and does not slice through one thing. */
export function autoCuts(D, W, H) {
  const B = 100, sum = new Float64Array(B + 1), n = new Float64Array(B + 1), s = 4;
  for (let y = s; y < H * 0.72; y += 2) for (let x = s; x < W - s; x += 2) {
    const i = y * W + x, g = Math.max(Math.abs(D[i + s] - D[i - s]), Math.abs(D[i + s * W] - D[i - s * W]));
    const b = Math.round(D[i] * B); sum[b] += Math.min(g, 0.12); n[b]++;
  }
  const score = (t) => { let a = 0, c = 0; for (let b = t - 2; b <= t + 2; b++) { a += sum[b]; c += n[b]; } return c ? a / c : 0; };
  const front = (t) => { let a = 0, c = 0; for (let b = 0; b <= B; b++) { c += n[b]; if (b >= t) a += n[b]; } return a / c; };
  let cuts = [0.45, 0.2], top = -1;
  for (let near = 30; near <= 65; near++) for (let mid = 6; mid <= near - 10; mid++) {
    const f = front(near), m = front(mid), v = score(near) + score(mid);
    if (f > 0.12 && f < 0.66 && m > f + 0.06 && m < 0.95 && v > top) { top = v; cuts = [near / B, mid / B]; }
  }
  return cuts;
}
