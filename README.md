# Sakhi Kunj website

Next.js storefront in English (`/`) and Hindi (`/hi`), with real-time 3D built in code (three.js).

    npm install
    npm run dev        # Node 20.9 or newer

- **Brand:** colours, radii and motion live in `design/tokens.json`. Fonts are loaded in `src/app/[lang]/layout.tsx`, logos are in `public/brand`.
- **Data:** set `API_URL` (see `.env.example`) to use the backend. Without it the site runs on the sample catalogue in `src/data`.
- **3D:** `src/three/models.tsx` holds the products, `kunj.tsx` the home page grove. `node scripts/shoot.mjs stills` redraws the still pictures from the dev server on port 3100.

## Before launch
1. Set `API_URL`, `REVALIDATE_SECRET` and `NEXT_PUBLIC_SITE_URL`.
2. Set `SITE_LIVE=1`. Until then every page is `noindex`, so sample products never reach Google.
3. Submit `/sitemap.xml` in Google Search Console.
