import { isLang } from "@/i18n";
import { getProduct } from "@/lib/api";
/** The saved list lives on the device as slugs; this turns them into pieces. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, l = q.get("lang") ?? "en", slugs = (q.get("slugs") ?? "").split(",").filter((s) => /^[a-z0-9-]{1,120}$/.test(s)).slice(0, 60);
  try { return Response.json((await Promise.all(slugs.map((s) => getProduct(s, isLang(l) ? l : "en")))).filter(Boolean)); }
  catch { return Response.json({ message: "Unavailable" }, { status: 502 }); }
}
