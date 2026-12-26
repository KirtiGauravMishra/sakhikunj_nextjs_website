import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

/** Called by the backend when content changes in the CRM, so an edit is live in seconds. */
export async function POST(req: Request) {
  const want = Buffer.from(process.env.REVALIDATE_SECRET ?? ""), got = Buffer.from(req.headers.get("x-revalidate-secret") ?? "");
  if (!want.length || want.length !== got.length || !timingSafeEqual(want, got)) return Response.json({ ok: false }, { status: 401 });
  const { tags } = (await req.json().catch(() => ({}))) as { tags?: unknown };
  if (!Array.isArray(tags)) return Response.json({ ok: false }, { status: 400 });
  const clean = tags.filter((t): t is string => typeof t === "string" && t.length <= 256).slice(0, 100);
  clean.forEach((t) => revalidateTag(t, { expire: 0 }));
  return Response.json({ ok: true, revalidated: clean.length });
}
