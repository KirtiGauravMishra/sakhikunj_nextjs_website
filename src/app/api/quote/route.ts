import { isLang } from "@/i18n";
import { getQuote } from "@/lib/api";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!Array.isArray(body?.items) || body.items.length > 60) return Response.json({ message: "items must be a list" }, { status: 400 });
  const lang = isLang(body.lang) ? body.lang : "en";
  try { return Response.json(await getQuote({ items: body.items, couponCode: body.couponCode || undefined }, lang)); }
  catch { return Response.json({ message: "Quote unavailable" }, { status: 502 }); }
}
