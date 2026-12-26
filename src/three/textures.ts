import * as THREE from "three";

const cache = new Map<string, THREE.Texture>();
function canvasTexture(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, repeat?: [number, number]) {
  const hit = cache.get(key);
  if (hit) return hit;
  const el = document.createElement("canvas");
  el.width = w; el.height = h;
  draw(el.getContext("2d")!, w, h);
  const tex = new THREE.CanvasTexture(el);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(...repeat); }
  cache.set(key, tex);
  return tex;
}
const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function lotus(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, edge: string) {
  c.save(); c.translate(x, y);
  for (const [n, len, spread] of [[7, 1, 1.25], [5, 0.78, 0.8], [3, 0.6, 0.4]] as const) {
    for (let i = 0; i < n; i++) {
      c.save(); c.rotate((i / (n - 1) - 0.5) * 2 * spread);
      c.beginPath(); c.moveTo(0, r * 0.2);
      c.bezierCurveTo(-r * 0.42, -r * 0.2 * len, -r * 0.2, -r * 0.8 * len, 0, -r * len);
      c.bezierCurveTo(r * 0.2, -r * 0.8 * len, r * 0.42, -r * 0.2 * len, 0, r * 0.2);
      c.fillStyle = fill; c.fill(); c.lineWidth = Math.max(1, r * 0.045); c.strokeStyle = edge; c.stroke(); c.restore();
    }
  }
  c.restore();
}

/** Zari buti cloth for poshaks. */
export const fabric = (base: string, zari = "#f2c15a") =>
  canvasTexture(`fabric-${base}-${zari}`, 512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.07; c.fillStyle = "#fff";
    for (let i = 0; i < h; i += 4) c.fillRect(0, i, w, 1);
    c.globalAlpha = 1;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = (i + (j % 2 ? 0.5 : 0)) * 128 + 32, y = j * 128 + 72;
      c.fillStyle = zari;
      for (let p = 0; p < 8; p++) { c.save(); c.translate(x, y); c.rotate((p * Math.PI) / 4); c.beginPath(); c.ellipse(0, -15, 4.5, 11, 0, 0, 7); c.fill(); c.restore(); }
      c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
      c.beginPath(); c.arc(x + 64, y + 52, 3, 0, 7); c.fill();
    }
  }, [5, 1.4]);

/** A lotus-pond pichwai: rows of lotus under a full moon, with a gold border. No faces, by the brand's maryada. */
export const pichwai = (ground: string) =>
  canvasTexture(`pichwai-${ground}`, 900, 1200, (c, w, h) => {
    const r = rnd(41);
    c.fillStyle = "#a8184f"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#f2b84b"; c.fillRect(24, 24, w - 48, h - 48);
    c.fillStyle = "#7b1238"; c.fillRect(32, 32, w - 64, h - 64);
    for (let i = 0; i < 15; i++) for (const y of [66, h - 66]) lotus(c, 78 + i * 53, y + 10, 22, "#f6c6cc", "#a8184f");
    for (let i = 1; i < 21; i++) for (const x of [66, w - 66]) lotus(c, x, 74 + i * 52, 22, "#f6c6cc", "#a8184f");
    c.fillStyle = "#f2b84b"; c.fillRect(100, 100, w - 200, h - 200);
    c.save(); c.beginPath(); c.rect(108, 108, w - 216, h - 216); c.clip();
    const g = c.createLinearGradient(0, 108, 0, h); g.addColorStop(0, ground); g.addColorStop(1, "#0b2324");
    c.fillStyle = g; c.fillRect(100, 100, w, h);
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,240,200,${0.3 + r() * 0.6})`; c.beginPath(); c.arc(108 + r() * (w - 216), 108 + r() * 420, 1 + r() * 2.2, 0, 7); c.fill(); }
    c.fillStyle = "#fff6dc"; c.beginPath(); c.arc(w / 2, 300, 92, 0, 7); c.fill();
    c.strokeStyle = "#f2b84b"; c.lineWidth = 3; for (const q of [108, 122]) { c.beginPath(); c.arc(w / 2, 300, q, 0, 7); c.stroke(); }
    for (let row = 0; row < 7; row++) {
      const y = 540 + row * 92, s = 34 + row * 8, n = 8 - Math.floor(row / 2);
      for (let i = -1; i <= n; i++) {
        const x = 108 + ((i + (row % 2 ? 0.5 : 0)) / (n - 1)) * (w - 216);
        c.fillStyle = row % 2 ? "#2f7a63" : "#246352"; c.beginPath(); c.ellipse(x + s, y + s * 0.65, s * 1.05, s * 0.42, 0, 0, 7); c.fill();
        c.strokeStyle = "#8cc7a5"; c.lineWidth = 1.4; c.stroke();
        c.strokeStyle = "#5da083"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y + 60, x - 4, y + 110); c.stroke();
        lotus(c, x, y, s, (row + i) % 3 === 0 ? "#fff1f0" : "#f49bb0", "#c23a68");
      }
    }
    c.restore();
  });

/** The eye and barbs of a peacock feather, on transparent ground. */
export const morPankh = () =>
  canvasTexture("mor-pankh", 512, 1024, (c) => {
    const r = rnd(7);
    c.lineCap = "round";
    for (let i = 0; i < 300; i++) {
      const t = i / 300, y = 960 - t * 700, side = i % 2 ? 1 : -1, len = (70 + 150 * Math.sin(Math.min(1, t * 1.05) * 2.3)) * (0.85 + r() * 0.25);
      c.strokeStyle = ["#2f8f5b", "#5fae45", "#a98f2f", "#1c7a63"][Math.floor(r() * 4)]; c.lineWidth = 3;
      c.beginPath(); c.moveTo(256, y); c.quadraticCurveTo(256 + side * len * 0.6, y - 40, 256 + side * len, y - 120 - r() * 40); c.stroke();
    }
    c.strokeStyle = "#e9dcae"; c.lineWidth = 9; c.beginPath(); c.moveTo(256, 1020); c.lineTo(256, 330); c.stroke();
    for (const [rx, ry, dy, f] of [[176, 226, 0, "#6d9a3a"], [150, 196, 8, "#b98a2c"], [118, 154, 16, "#1fa39a"], [78, 100, 30, "#1c3c9c"]] as const) {
      c.fillStyle = f; c.beginPath(); c.ellipse(256, 262 + dy, rx, ry, 0, 0, 7); c.fill();
    }
    c.fillStyle = "#0b1230"; c.beginPath(); c.moveTo(256, 230); c.bezierCurveTo(190, 190, 176, 340, 256, 366); c.bezierCurveTo(336, 340, 322, 190, 256, 230); c.fill();
  });

export const glow = () =>
  canvasTexture("glow", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });

export const wood = () =>
  canvasTexture("wood", 256, 256, (c, w, h) => {
    const r = rnd(9); c.fillStyle = "#6b3f22"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(${r() > 0.5 ? "40,18,6" : "180,120,70"},.25)`; c.lineWidth = 1 + r() * 2; const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(80, y + r() * 12, 160, y - r() * 12, w, y); c.stroke(); }
  }, [2, 2]);
