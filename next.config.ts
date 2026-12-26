import type { NextConfig } from "next";

const api = process.env.API_URL;
const apiHost = api ? new URL(api) : null;

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: __dirname },
  images: {
    formats: ["image/avif", "image/webp"],
    // Next refuses pictures from this computer itself; only local development needs them.
    dangerouslyAllowLocalIP: apiHost?.hostname === "localhost",
    remotePatterns: apiHost
      ? [{ protocol: apiHost.protocol.replace(":", "") as "http" | "https", hostname: apiHost.hostname, port: apiHost.port }]
      : [],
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
