// Makes the 3D pieces for every kunj photo in the CRM that has none yet, and sends them back.
//   API=http://localhost:4000/api/v1 ADMIN_EMAIL=... ADMIN_PASSWORD=... LAMA=... node scripts/kunj/sync.mjs [key]
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const { API = "http://localhost:4000/api/v1", ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env, only = process.argv[2];
const ok = async (r) => { if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`); return r.status === 204 ? null : r.json(); };
const { accessToken } = await ok(await fetch(`${API}/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) }));
const auth = { authorization: `Bearer ${accessToken}` }, found = await ok(await fetch(`${API}/admin/scenes`, { headers: auth }));
const list = Array.isArray(found) ? found : (found.items ?? Object.entries(found).map(([key, s]) => ({ key, ...s })));
const cuts = JSON.parse(readFileSync(new URL("./cuts.json", import.meta.url), "utf8")), build = fileURLToPath(new URL("./build.mjs", import.meta.url));
let made = 0;
for (const s of list) for (const shape of ["wide", "tall"]) {
  const v = s[shape];
  if (!v?.photo || v.layers || (only && s.key !== only)) continue;
  const dir = mkdtempSync(join(tmpdir(), "kunj-"));
  try {
    const src = join(dir, "source"), got = await fetch(v.photo);
    if (!got.ok) throw new Error(`photo ${got.status}`);
    writeFileSync(src, Buffer.from(await got.arrayBuffer()));
    execFileSync(process.execPath, [process.env.BUILD ?? build, src, dir, ...(cuts[`${s.key}/${shape}`] ?? cuts.default)], { stdio: ["ignore", "ignore", "inherit"] });
    const f = new FormData(); f.append("photo", v.photo);
    for (const n of ["near.webp", "mid.webp", "far.webp", "near-s.webp", "mid-s.webp", "far-s.webp", "depth.png"]) f.append("files", new Blob([readFileSync(join(dir, n))], { type: n.endsWith("png") ? "image/png" : "image/webp" }), n);
    await ok(await fetch(`${API}/admin/scenes/${s.key}/${shape}/pieces`, { method: "PUT", headers: auth, body: f }));
    made++; console.log("made", s.key, shape);
  } catch (e) { process.exitCode = 1; console.log("FAILED", s.key, shape, e.message); } finally { rmSync(dir, { recursive: true, force: true }); }
}
console.log(made, "made");
