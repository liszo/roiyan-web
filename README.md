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

## Deploy to Liara (D-087) — Docker app

The site runs as a **Docker** app on Liara, in the same private network (`roiyan`) as the API, the PostgreSQL database and the object-storage bucket. Full list of Liara resources and the back-end steps: roiyan-api `README.md` (and `25_BACKEND_SETUP_GUIDE.md`).

**Once**

1. Liara console → Apps → create → platform **Docker** → name **`roiyanfrontend`** (must match `"app"` in `liara.json`) → private network **`roiyan`**.
2. App → Settings → **Environment variables**:

   ```
   USE_MOCK_API=false
   API_URL=http://roiyanbackend:3000
   API_INTERNAL_KEY=<same as roiyan-api>
   REVALIDATE_SECRET=<same as roiyan-api>
   MEDIA_BASE_URL=<public address of the roiyan-media bucket>
   ```

   `API_URL` uses the private network (the API's app name as host). Before the API exists, set only `USE_MOCK_API=true`.
3. Terminal: `npm install -g @liara/cli`, then `liara login` (Liara's own program asks for your email and password).

**Every deploy**

1. `npm run build` and `npm run lint` pass locally.
2. `liara deploy` — uploads the project (without what `.liaraignore` lists); Liara builds the `Dockerfile` (base image and npm packages through Liara's mirrors) and starts the container on port 3000.
   - Console alternative: zip the folder **without** `node_modules`, `.next`, `.git` and **`.env.local`** → app → new deploy → upload → port **3000**.
3. ✅ The deploy ends with a success message; open `https://roiyanfrontend.liara.run` on your phone over mobile data.

Changing environment variables needs only a restart (Liara restarts on save), not a new build: they are read when the container starts. roiyan-api calls `/api/revalidate` after a price change in `/panel`, so catalog pages refresh by themselves.

**If the build fails** while pulling the base image or packages, check Liara's mirror status; builds run in Germany (`"location": "germany"` in `liara.json`). On "unknown parent image ID", deploy once with `liara deploy --no-cache`.

**Launch day (`42_PROJECTS.md` Phase 3):** remove the pre-launch `noindex` (in `app/layout.tsx` and `app/robots.ts`), then Liara app → Domains → add `roiyan.com` and `www.roiyan.com` and copy the DNS records Liara shows to the DNS provider.

One deploy path only: `liara deploy` (or the console upload). If we later switch to Liara's GitHub integration, stop using `liara deploy`.

## How production runs

`next.config.ts` sets `output: "standalone"`. The `Dockerfile` installs packages, runs `npm run build` (whose `postbuild` step, `scripts/prepare-standalone.mjs`, copies `public/` and `.next/static/` into `.next/standalone/`), then copies only `.next/standalone` into a small image that runs `node server.js` on `0.0.0.0:3000` as the unprivileged `node` user. Locally, `npm start` (`scripts/start.mjs`) runs the same standalone server. Pages that read API data at request time call `connection()`, so the build itself never needs `API_URL`.

Media (posters, videos, case images) lives in Liara object storage, not in `public/`: use `mediaUrl(key)` from `lib/media.ts` (`MEDIA_BASE_URL`), and `next/image` accepts `*.liara.space` hosts.
