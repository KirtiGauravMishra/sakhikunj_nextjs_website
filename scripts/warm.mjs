// Opens every page and asks once for every picture size on it, so no visitor waits for a picture to be made.
//   BASE=http://localhost:3102 node scripts/warm.mjs        Run it after a start, a deploy or many new photos.
const BASE = process.env.BASE ?? "http://localhost:3102", pages = new Set(["/", "/hi"]), pics = new Set();
async function each(list, n, fn) { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); }
for (const m of (await (await fetch(BASE + "/sitemap.xml")).text()).matchAll(/<loc>([^<]+)/g)) pages.add(new URL(m[1]).pathname);
let bad = 0;
await each(pages, 4, async (p) => { const r = await fetch(BASE + p); if (!r.ok) { bad++; console.log(r.status, p); } for (const m of (await r.text()).matchAll(/\/_next\/image\?url=[^"\s]+?w=(\d+)&amp;q=\d+/g)) if (+m[1] <= 2048) pics.add(m[0].replaceAll("&amp;", "&")); });
await each(pics, 6, async (p) => { const r = await fetch(BASE + p, { headers: { accept: "image/webp" } }).catch(() => null); if (!r?.ok) { bad++; console.log(r?.status, p); } else await r.arrayBuffer(); });
console.log(`${pages.size} pages, ${pics.size} pictures, ${bad} failed`);
process.exitCode = bad ? 1 : 0;
