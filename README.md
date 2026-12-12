# roiyan-web

Front end of **roiyan.com** — Persian (RTL) Next.js 16 site: pages, 9-screen wizard, plan page, `/panel`.
Data comes only from `roiyan-api` (NestJS). Rules for Claude and contributors: `CLAUDE.md`. Design: `DESIGN.md`.

## Run locally

| Command | What it does | Success looks like |
|---|---|---|
| `npm install` | Downloads the packages in `package.json` | Ends with "added … packages" |
| `copy .env.example .env.local` (PowerShell) | Creates your local settings file. Fill `API_INTERNAL_KEY` with the same value as in roiyan-api's `.env`, and start roiyan-api (`npm run start:dev`, port 4000) — or set `USE_MOCK_API=true` for sample data | A new `.env.local` file appears |
| `npm run dev` | Starts the site for development | Open http://localhost:3000 |
| `npm run build` | Makes the production build (same as Liara) | Route table + `prepare-standalone: copied .next/static` |
| `npm run lint` | Checks the code | No errors printed |
| `npm start` | Runs the production build | `Ready` — open http://localhost:3000 |
| `npm run api:types` | Regenerates `lib/api/schema.d.ts` from roiyan-api's `/docs/json` (run after API changes; needs `API_URL` in `.env.local`) | `api:types: wrote lib/api/schema.d.ts` |

## Deploy to Liara (D-087)

Liara settings live in `liara.json` (app `roiyan-web`, platform `next`, Node 22, port 3000, build in Iran).
`.liaraignore` decides what is uploaded: no `node_modules`, `.next`, `.env*`, `docs/`, `content/` or Claude files.

**Once**

1. Liara console → create an app, platform **Next.js**, name **`roiyan-web`** (must match `"app"` in `liara.json`).
2. App → Settings → **Environment variables** → add `USE_MOCK_API` = `true` → save. (Liara restarts the app.)
3. Terminal: `npm install -g @liara/cli` (installs Liara's tool), then `liara login` (asks for your Liara email and password — Liara's own program, that's fine).

**Every deploy**

1. `npm run build` and `npm run lint` pass locally.
2. `liara deploy` — uploads the project; Liara runs `npm install`, `npm run build`, then `npm start`.
3. ✅ The terminal ends with a success message; open `https://roiyan-web.liara.run` on your phone over mobile data.

**When the API is live:** set `USE_MOCK_API` = `false`, add `API_URL` = `https://api.roiyan.com` (or the temporary `https://roiyan-api.liara.run`), `API_INTERNAL_KEY` and `REVALIDATE_SECRET` — the **same** values as in the `roiyan-api` app (values from the password manager). No redeploy needed — environment variables are read when the app starts. roiyan-api calls `/api/revalidate` after a price change in `/panel`, so catalog pages refresh by themselves.

**If the build fails while downloading packages:** in `liara.json` change `"location": "iran"` to `"germany"` and deploy again. If one package is missing from Liara's npm mirror, add `"mirror": false` inside `"next"`.

**Launch day (`42_PROJECTS.md` Phase 3):** remove the pre-launch `noindex` (in `app/layout.tsx` and `app/robots.ts`), then Liara app → Domains → add `roiyan.com` and `www.roiyan.com` and copy the DNS records Liara shows to the DNS provider.

One deploy path only: `liara deploy` from the terminal. If we later switch to Liara's GitHub integration, stop using `liara deploy` and remove `"app"` and `"platform"` from `liara.json` (Liara's docs say they must not be used with GitHub deploys).

## How production runs

`next.config.ts` sets `output: "standalone"` (Liara's documented setting; `"modifyConfig": false` stops Liara from editing the config). After `next build`, `scripts/prepare-standalone.mjs` copies `public/` and `.next/static/` into `.next/standalone/`, and `npm start` (`scripts/start.mjs`) runs `.next/standalone/server.js` on `0.0.0.0:$PORT`. Pages that read API data at request time call `connection()`, so the build itself never needs `API_URL`.
