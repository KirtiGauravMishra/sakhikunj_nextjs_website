# Sakhi Kunj website

Next.js storefront in English (`/`) and Hindi (`/hi`), with real-time 3D built in code (three.js).

    npm install
    npm run dev        # Node 20.9 or newer

- **Brand:** colours, radii and motion live in `design/tokens.json`. Fonts are loaded in `src/app/[lang]/layout.tsx`, logos are in `public/brand`.
- **Data:** set `API_URL` (see `.env.example`) to use the backend. Without it the site runs on the sample catalogue in `src/data`.
- **3D:** `src/three/darshan.tsx` is the walk through the kunjs and `mala.tsx` the mala on the studio table. The poshak and gift box studios use the real photographs, coloured part by part (`public/studio`).
- **Type:** Rozha One only for the logo, the greeting and kunj names over their own scene; Tiro Devanagari Hindi for page and section titles; Mukta for everything else.
- **Test the buying flow:** `scripts/flow.mjs` presses the real buttons. Use it only against a test database.

## Before launch
1. Set `API_URL`, `REVALIDATE_SECRET` and `NEXT_PUBLIC_SITE_URL`.
2. Set `SITE_LIVE=1`. Until then every page is `noindex`, so sample products never reach Google.
3. Submit `/sitemap.xml` in Google Search Console.
