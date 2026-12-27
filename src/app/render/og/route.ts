import sharp from "sharp";

const W = 1200, H = 630;
const homes = [process.env.API_URL, process.env.MEDIA_URL].filter((u): u is string => !!u).map((u) => new URL(u).origin);

/** A tall photo in the middle, its edges drawn out softly to both sides. */
async function onItsOwnGround(img: Buffer) {
  const mid = await sharp(img).resize(W, H, { fit: "inside" }).toBuffer({ resolveWithObject: true }), side = W - mid.info.width, top = H - mid.info.height;
  const at = { left: Math.floor(side / 2), top: Math.floor(top / 2) };
  const ground = await sharp(mid.data).extend({ ...at, right: side - at.left, bottom: top - at.top, extendWith: "copy" }).blur(12).toBuffer();
  return sharp(ground).composite([{ input: mid.data, ...at }]);
}

/** The picture a shared link shows: always 1200 × 630. Scenes are framed as on the page; a tall photo stands on its own ground. */
export async function GET(req: Request) {
  const { origin, searchParams } = new URL(req.url), src = searchParams.get("src") ?? "";
  let from: URL;
  try { from = new URL(src, origin); } catch { return new Response(null, { status: 400 }); }
  if (from.origin !== origin && !homes.includes(from.origin)) return new Response(null, { status: 400 });
  if (from.origin === origin && !/\.(jpe?g|png|webp)$/i.test(from.pathname) && !from.pathname.startsWith("/api/sk/")) return new Response(null, { status: 400 });
  const got = await fetch(from, { redirect: "error" }).catch(() => null);
  if (!got?.ok || !got.headers.get("content-type")?.startsWith("image/")) return new Response(null, { status: 404 });
  try {
    const img = Buffer.from(await got.arrayBuffer()), { width: w = 0, height: h = 0 } = await sharp(img).metadata();
    const out = w > h * 1.2
      ? sharp(img).extract({ left: 0, top: 0, width: Math.floor(w * 0.885), height: Math.floor(h * 0.885) }).resize(W, H, { fit: "cover" })
      : await onItsOwnGround(img);
    return new Response(new Uint8Array(await out.jpeg({ quality: 82, mozjpeg: true }).toBuffer()), { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=86400, s-maxage=2592000" } });
  } catch { return new Response(null, { status: 415 }); }
}
