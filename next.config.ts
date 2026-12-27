import type { NextConfig } from "next";

const api = process.env.API_URL;
// Pictures come from the API, or from MEDIA_URL when the API hands out another address for them.
const hosts = [api, process.env.MEDIA_URL].filter((u): u is string => !!u).map((u) => new URL(u));
const atHome = hosts.some((h) => /^(localhost|127\.|192\.168\.|10\.)/.test(h.hostname));

const config: NextConfig = {
  poweredByHeader: false,
  // A second folder lets a new build be made while the old one is still being served.
  distDir: process.env.DIST_DIR || ".next",
  devIndicators: false,
  turbopack: { root: __dirname },
  images: {
    formats: ["image/webp"],
    minimumCacheTTL: 2678400,
    // Next refuses pictures from this computer and the home network; only local development needs them.
    dangerouslyAllowLocalIP: atHome,
    remotePatterns: hosts.map((h) => ({ protocol: h.protocol.replace(":", "") as "http" | "https", hostname: h.hostname, port: h.port })),
  },
  async rewrites() {
    // The browser only ever talks to this origin, so the API needs no CORS entry per domain.
    return api ? [{ source: "/api/sk/:path*", destination: `${api}/:path*` }] : [];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      { source: "/renders/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
    ];
  },
};
export default config;
