// Takes pictures of the running site with the installed Chrome. No extra packages needed.
//   node scripts/shoot.mjs stills            -> public/renders/*.webp (needs `npm run dev`)
//   node scripts/shoot.mjs walk <path> <out.gif> [from] [to] [frames]  -> a moving picture of scrolling
//   node scripts/shoot.mjs page <path> <out.png> [width] [height] [scrollY] ...repeat after "--"
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const BASE = process.env.BASE ?? "http://localhost:3100";
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const dir = mkdtempSync(join(tmpdir(), "kunj-shoot-"));
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "--no-first-run", "--hide-scrollbars", "--ignore-gpu-blocklist", "--enable-gpu", "about:blank"], { stdio: "ignore" });
let port;
for (let i = 0; i < 60 && !port; i++) { await wait(200); try { port = readFileSync(join(dir, "DevToolsActivePort"), "utf8").split("\n")[0]; } catch {} }

export async function shot({ url, w, h, dpr = 1, mobile = false, scroll = 0, transparent = false, settle = 2500, waitReady = false, js, each }) {
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait4 = new Map(), errors = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { wait4.get(d.id)?.(d.result ?? d); wait4.delete(d.id); } else if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 300)); else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errors.push(d.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300)); };
  const send = (method, params = {}) => new Promise((r) => { wait4.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const evalJs = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: dpr, mobile });
  if (transparent) await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  await send("Page.navigate", { url: BASE + url });
  if (waitReady) for (let i = 0; i < 60 && (await evalJs("document.title")) !== "ready"; i++) await wait(200); else for (let i = 0; i < 100 && (await evalJs("document.readyState")) !== "complete"; i++) await wait(200);
  if (scroll) { await wait(1200); await evalJs(`document.documentElement.style.scrollBehavior="auto";scrollTo(0,${scroll < 0 ? `document.body.scrollHeight*${-scroll}` : scroll})`); }
  await wait(settle);
  if (each) { for (let i = 0; i < each.n; i++) { await evalJs(`scrollTo({top:${each.from + (each.to - each.from) * i / (each.n - 1)},behavior:"instant"})`); await wait(110); each.fn(Buffer.from((await send("Page.captureScreenshot", { format: "jpeg", quality: 90 })).data, "base64")); } }
  const value = js ? await evalJs(js) : undefined;
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  ws.close(); await fetch(`http://127.0.0.1:${port}/json/close/${t.id}`);
  return { png: Buffer.from(data, "base64"), errors: [...new Set(errors)], value };
}
export async function pool(list, n, fn) { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); }

const [mode, ...args] = process.argv.slice(2);
try {
  if (mode === "stills") {
    const src = readFileSync(new URL("../src/data/catalog.ts", import.meta.url), "utf8");
    const slugs = args.length ? args : [...src.matchAll(/\{ slug: "([^"]+)", sub:/g)].map((m) => m[1]);
    await pool(slugs, 3, async (s) => { const r = await shot({ url: `/render/${s}`, w: 640, h: 760, dpr: 2, transparent: true, waitReady: true, settle: 900 }); await sharp(r.png).trim({ threshold: 2 }).resize(900, 1100, { fit: "contain", background: "#0000" }).webp({ quality: 84 }).toFile(`public/renders/${s}.webp`); console.log(s, r.errors); });
  } else if (mode === "walk") {
    const [url, out, from = 0, to = 1200, n = 45] = args, frames = [];
    const r = await shot({ url, w: 1280, h: 720, settle: 4500, each: { from: +from, to: +to, n: +n, fn: (b) => frames.push(b) } });
    const small = await Promise.all(frames.map((b) => sharp(b).resize(+(process.env.WIDTH ?? 800)).png().toBuffer()));
    await sharp(small, { join: { animated: true } }).gif({ delay: +(process.env.DELAY ?? 90), loop: 0, effort: 4, colours: 200 }).toFile(out); console.log(out, frames.length, r.errors);
  } else if (mode === "page") {
    const jobs = args.join(" ").split(" -- ").map((s) => s.split(" "));
    await pool(jobs, 3, async ([url, out, w = 1440, h = 900, scroll = 0]) => { const r = await shot({ url, w: +w, h: +h, mobile: +w < 700, scroll: +scroll, settle: +(process.env.SETTLE ?? 4200), js: process.env.JS ?? "document.documentElement.scrollWidth>innerWidth?'OVERFLOW '+document.documentElement.scrollWidth:'ok'" }); await sharp(r.png).png().toFile(out); console.log(url, scroll, r.value, r.errors.map((e) => e.slice(0, 160))); });
  }
} finally { chrome.kill(); await wait(400); try { rmSync(dir, { recursive: true, force: true }); } catch {} }
