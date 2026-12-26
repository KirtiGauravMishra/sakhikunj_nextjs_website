import { NextResponse, type NextRequest } from "next/server";

/** /en/x is an internal address: the public one is /x, so visitors and crawlers only ever see one URL. */
export function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();
  const p = url.pathname;
  if (p === "/en" || p.startsWith("/en/")) {
    url.pathname = p.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  if (p === "/hi" || p.startsWith("/hi/")) return NextResponse.next();
  url.pathname = `/en${p === "/" ? "" : p}`;
  return NextResponse.rewrite(url);
}
export const config = { matcher: ["/((?!api/|_next/|render/|.*\\.[a-z0-9]+$).*)"] };
