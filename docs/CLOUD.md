# Running the full site on a new machine

Without `API_URL` the site runs by itself on sample products and the kunj scenes in `public/kunj`. To see the real thing (17 visible products with photos, sub-kunj scenes, 3D layers) it needs the backend and the content pack. No Cloudflare R2 values are needed.

## 1. Content pack

In the project's shared files: `sakhikunj-content-pack.zip.00` to `.10`. It holds the catalogue, scenes, blog, yatra, seva and granth content and all 481 pictures. It has no users, orders, requests or leads.

    cat /mnt/project-files/sakhikunj-content-pack.zip.* > pack.zip
    sha256sum pack.zip    # 9cbac5e984b69494222a0e865fbd84fd654bc1ad8f60b9fac1ba5b710c90269a
    mkdir pack && unzip -q pack.zip -d pack

The zip was made on Windows: `unzip` warns about backslashes in the names and still makes the `media` folder. Other tools may not, so check that `pack/media` has 481 files.

`pack/content.json` is one list per collection; `pack/media/` has the pictures under the names the content uses.

## 2. Backend

`sakhikunj_crm_backend`, branch `claude/project-thread-7wrcsw` (checked with `e472b0d`). Needs Node 22 and an empty MongoDB 8.

    npm install && npm run build -w @sakhikunj/api
    # from this repo, before any `npm run seed`:
    node scripts/load-content.mjs <pack folder> <backend checkout> mongodb://127.0.0.1:27017/sakhikunj_cloud

Then in `apps/api`, with its own `.env` (never commit it): `PORT=4020`, `MONGODB_URI` as above, `JWT_SECRET` any random 32+ characters, `PUBLIC_API_URL=http://localhost:4020`, `WEBSITE_REVALIDATE_SECRET=local-test`, `SCENE_3D=off`, and all `R2_` values empty. Start it with `node dist/main.js`. For the CRM login also set `ADMIN_EMAIL` and `ADMIN_PASSWORD` and run `npm run seed` after loading.

## 3. Site

    npm install
    export API_URL=http://localhost:4020/api/v1 MEDIA_URL=http://localhost:4020 REVALIDATE_SECRET=local-test
    npm run build && npx next start -p 3102

The API must be up during the build. Builds and dev touch `tsconfig.json`: run `git checkout tsconfig.json` afterwards. `DIST_DIR=<folder>` builds beside a copy that is being served.

## 4. Checks

- `npm run typecheck`
- `node scripts/warm.mjs` opens every page and picture (about 235 pages, 1,215 pictures).
- `PIECE=garam-masala node scripts/flow.mjs` buys, tracks, asks for a yatra and a seva. Test database only. Set `CHROME` to the browser's path; as root on Linux, add `--no-sandbox` to its arguments.

Not checked yet: page speed, coupons, the three studios by hand. There is no ESLint config.

## Worth knowing

- Tailwind 4: plain CSS classes beat utilities such as `lg:hidden`. Use `@utility` for anything a utility must override.
- `.framed` shows scenes 13% closer to keep a mark in the picture corner out of view. `pick.tsx` uses the same 1.13.
- `next.config.ts` allows pictures from local addresses only when `API_URL` or `MEDIA_URL` is local.
