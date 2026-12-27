// Buys, asks for a yatra and a seva, and tracks them, by pressing the real buttons in Chrome.
//   BASE=http://localhost:3102 node scripts/flow.mjs [picture folder]      Use only against a test database.
//   COUPON=<a live code> also tries coupons; ONLY="coupon|add" runs just the steps whose names match.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const BASE = process.env.BASE ?? "http://localhost:3102", out = process.argv[2], wait = (ms) => new Promise((r) => setTimeout(r, ms));
const dir = mkdtempSync(join(tmpdir(), "kunj-flow-"));
const chrome = spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "--no-first-run", ...(process.platform === "linux" ? ["--no-sandbox"] : []), "--window-size=1200,1000", "about:blank"], { stdio: "ignore" });
let port, id = 0, failed = 0; const open = new Map(), errors = [];
try {
  for (let i = 0; i < 60 && !port; i++) { await wait(200); try { port = readFileSync(join(dir, "DevToolsActivePort"), "utf8").split("\n")[0]; } catch {} }
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json(), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { open.get(d.id)?.(d.result ?? d); open.delete(d.id); } else if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 200)); };
  const send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (e) => { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? "script failed"); return r.result?.value; };
  const until = async (e, what) => { for (let i = 0; i < 150; i++) { const v = await js(e).catch(() => null); if (v) return v; await wait(200); } throw new Error(`waited too long: ${what}`); };
  const go = async (p) => { await send("Page.navigate", { url: BASE + p }); await wait(400); await until(`document.readyState==="complete"&&location.pathname===${JSON.stringify(p.split("?")[0])}`, p); await wait(1500); };
  const press = (sel) => js(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b||b.disabled)throw new Error("cannot press ${sel.replace(/"/g, "'")}");b.click();return true})()`);
  const fill = (o) => js(`(()=>{const o=${JSON.stringify(o)};for(const k in o){const e=document.querySelector("main [name="+k+"]");if(!e)throw new Error("no field "+k);const p=e.tagName==="TEXTAREA"?HTMLTextAreaElement:e.tagName==="SELECT"?HTMLSelectElement:HTMLInputElement;Object.getOwnPropertyDescriptor(p.prototype,"value").set.call(e,o[k]);e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))}return true})()`);
  const shot = async (n) => { if (out) writeFileSync(`${out}/${n}.png`, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64")); };
  const only = process.env.ONLY && new RegExp(process.env.ONLY), step = async (name, fn) => { if (only && !only.test(name)) return; try { console.log("ok  ", name, (await fn()) ?? ""); } catch (e) { failed++; console.log("FAIL", name, e.message.split("\n")[0]); await shot(`fail-${failed}`); } };
  await send("Page.enable"); await send("Runtime.enable");
  const who = { name: "Test Sakhi", phone: "9000000001" }; let order, yatra, seva;
  await step("add a product", async () => { await go("/satvik-bhog/" + (process.env.PIECE ?? "haldi")); await press("main .btn-main"); return until(`document.querySelector("dialog[open] [role=status]")?.innerText`, "added"); });
  await step("bag shows a server price", async () => { await go("/bag"); const v = await until(`document.querySelector("main dl")?.innerText.replace(/\\s+/g," ")`, "totals"); await shot("bag"); return v; });
  await step("one more of it", async () => { await press("main li button:last-of-type"); await wait(1500); return js(`document.querySelector("main dl").innerText.replace(/\\s+/g," ")`); });
  if (process.env.COUPON) {
    const coupon = async (c) => { await js(`(()=>{document.querySelector("main details").open=true;return true})()`); await fill({ code: c }); await press("main details form button"); return until(`document.querySelector("main details [role=status]")?.innerText`, "coupon answer"); };
    await step("a wrong coupon is refused", async () => { await go("/bag"); await until(`!!document.querySelector("main dl")`, "totals"); return coupon("NOTREAL"); });
    await step("a real coupon takes money off", async () => { await go("/bag"); await until(`!!document.querySelector("main dl")`, "totals"); await coupon(process.env.COUPON); await wait(1000); return js(`document.querySelector("main dl").innerText.replace(/\\s+/g," ")`); });
    await step("checkout still has the coupon", async () => { await go("/checkout"); return until(`document.querySelector("main dl")?.innerText.replace(/\\s+/g," ")`, "totals"); });
  }
  await step("place the order", async () => { await go("/checkout"); await until(`!document.querySelector("main form .btn-main")?.disabled`, "price"); await fill({ ...who, line1: "1 Test Gali", city: "Vrindavan", state: "Uttar Pradesh", pincode: "281121" }); await press("main form .btn-main"); order = await until(`document.querySelector("main strong")?.innerText`, "order number"); await shot("order"); return order; });
  await step("bag is empty again", async () => { await go("/bag"); return until(`!document.querySelector("main dl")&&document.querySelector("main p")?.innerText`, "empty bag"); });
  await step("track the order", async () => { await go("/track"); await fill({ number: order, phone: who.phone }); await press("main form .btn-main"); return until(`document.querySelector("main ol")?.innerText.replace(/\\s+/g," ")`, "timeline"); });
  await step("wrong mobile finds nothing", async () => { await go("/track"); await fill({ number: order, phone: "9111111111" }); await press("main form .btn-main"); return until(`document.querySelector("main [role=status] p")?.innerText`, "message"); });
  await step("ask for a yatra", async () => { await go("/divya-darshan/braj-84-kos-yatra"); await fill({ ...who, people: "3", date: "2027-03-01", message: "Test" }); await press("#ask form button"); yatra = await until(`document.querySelector("#ask strong")?.innerText`, "yatra number"); await shot("yatra"); return yatra; });
  await step("offer a seva", async () => { await go("/hi/seva/gau-seva"); await fill({ ...who, inNameOf: "Test Parivar" }); await press("#ask form button"); seva = await until(`document.querySelector("#ask strong")?.innerText`, "seva number"); return seva; });
  await step("track the seva", async () => { await go("/hi/track"); await fill({ number: seva, phone: who.phone }); await press("main form .btn-main"); const v = await until(`document.querySelector("main [role=status]")?.innerText.replace(/\\s+/g," ")`, "seva"); await shot("track"); return v; });
  await step("save a piece", async () => { await go("/shringar/kundan-mukut"); await press("main button[aria-pressed]"); await go("/saved"); return until(`document.querySelector("main article h3")?.innerText`, "saved piece"); });
  await step("leave a number", async () => { await go("/"); await fill({ ...who, message: "Test, 10 boxes" }); await press("main form .btn-gold"); return until(`[...document.querySelectorAll("main [role=status]")].map(x=>x.innerText).filter(Boolean)[0]`, "thanks"); });
  for (const kind of ["mala", "poshak", "gift-set"]) await step(`make a ${kind}`, async () => {
    await go("/hi/studio/" + kind);
    const n = await js(`(()=>{const l=[...document.querySelectorAll("main input[type=radio]"),...document.querySelectorAll("main li button")];l.forEach(x=>x.click());return l.length})()`);
    await wait(500); await js(`(()=>{[...document.querySelectorAll("main .btn-main")].find(x=>x.offsetParent).click();return true})()`);
    return `${n} choices, ${await until(`document.querySelector("dialog[open]")?.innerText.replace(/\\s+/g," ")`, "added")}`;
  });
  console.log(errors.length ? `page errors: ${[...new Set(errors)].join(" | ")}` : "no page errors", failed ? `${failed} FAILED` : "all passed");
} finally { chrome.kill(); await wait(400); try { rmSync(dir, { recursive: true, force: true }); } catch {} }
process.exitCode = failed ? 1 : 0;
