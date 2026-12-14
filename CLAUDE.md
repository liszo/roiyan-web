# CLAUDE.md — roiyan.com front end (`roiyan-web`)

@docs/MASTER_BRIEF.md

> **Purpose:** instructions for Claude (Claude Code or chat) when working on the roiyan.com **front-end** code. Copy this file to the `roiyan-web` repo root as `CLAUDE.md` (and `22_DESIGN.md` as `DESIGN.md`). The back end (`roiyan-api`, NestJS) has its own CLAUDE.md in that repo; architecture in `21_TECH_ARCHITECTURE.md`.
> **Read when:** before writing, reviewing or debugging any roiyan.com front-end code.
> **Updated:** 2026-12-13 (22 Azar 1405) — build pack prompts 1–4: route skeleton for every docs/21 §4 page, (site)/(flow) route groups, navbar + mega-menu + NIGHT footer, 3D hero, hybrid direction (DESIGN.md §12.12), tests; 2026-12-12 — real pages: home `/`, wizard `/tashkhis`, plan `/plan/[code]`, booking `/rezerv` in the Ledger direction (DESIGN.md §12); direction previews removed; Liara Docker app (Dockerfile), media from object storage; connected to roiyan-api (generated types, revalidate webhook, env template), Next.js 16.5.1; 2026-10-21 (29 Mehr 1405) — Liara deploy setup (standalone output, `liara.json`, `.liaraignore`, pre-launch noindex); 2026-10-14: WordPress removed; the front end talks only to our NestJS API (D-090…D-093); fresh Next.js 16 project (D-088); everything on Liara (D-087); rich media under a budget (D-086); brand fixed (D-077)

## What this project is

roiyan.com is the Persian-only, RTL sales site of Roiyan, an Iran-market growth agency. Its core is a **9-screen diagnostic wizard** that builds a personalized, priced plan (`/plan/[code]`). Catalog, prices, leads and plans live in **our own back end** (`roiyan-api`: NestJS on Fastify + PostgreSQL at `api.roiyan.com`). This repo is the **front end only**: pages, wizard, plan page and the founders' `/panel`. Business context: catalog `10_SERVICE_CATALOG.md`, pricing `11_PRICING_AND_OUTCOME_MODEL.md`, wizard spec `20_WEBSITE_WIZARD_SPEC.md`, architecture `21_TECH_ARCHITECTURE.md`, design `22_DESIGN.md` (copied here as `DESIGN.md`), setup steps `23_FRONTEND_SETUP_GUIDE.md`.

## Stack

- **Front end (this repo):** Next.js 16 (App Router, Turbopack) · React · TypeScript · Tailwind CSS v4 · shadcn/ui in RTL mode · next-intl (locale `fa` only) · react-hook-form + Zod for forms · Node.js 22 LTS.
- **Motion & visuals:** Motion · GSAP + `@gsap/react` · Three.js + React Three Fiber + drei · Lenis (optional) · video backgrounds from Liara object storage — public pages, under the budget in rule 7 (D-086).
- **Back end (other repo):** `roiyan-api` — TypeScript on Node.js, **NestJS 12 on the Fastify adapter**, PostgreSQL + Drizzle (proposed D-096; replaces Prisma from D-091), at `api.roiyan.com` (D-090). It owns the database, the plan engine, OTP/SMS (Melipayamak), payments (Zarinpal) and email (Brevo). Its rules: `roiyan-api/CLAUDE.md`; setup: `25_BACKEND_SETUP_GUIDE.md`.
- **API contract:** the API publishes OpenAPI; this repo generates its types into `lib/api/schema.d.ts` (`openapi-typescript`) and calls the API with `openapi-fetch` (D-091).
- **Hosting — everything on Liara (D-087):** this Next.js app, the NestJS API, PostgreSQL, object storage, n8n.
- **No WordPress** in Roiyan's own stack (D-090).
- Repo: `roiyan-web` (new, private). The old `liszo/roiyan-nextjs` repo is a read-only reference.

## Commands

```bash
npm install          # install packages from package.json
npm run dev          # local dev at http://localhost:3000
npm run build        # must pass before any commit (Next.js 16 no longer runs lint during build)
npm run lint         # run separately — must pass too
npm start            # runs the production build (Liara uses this)
npm run api:types    # regenerate lib/api/schema.d.ts from the API's OpenAPI (after API changes)
npm test             # unit tests (Vitest) — must pass
npm run test:e2e     # smoke tests (Playwright) against a running app (npm run dev + API)
npm run check:links -- <url>   # crawl every page; fails on 404/500, error states, empty main, h1 count, console errors
npm run hero:poster  # re-render public/hero-poster.webp after changing the hero scene (app running)
```

## Key paths

| Path | What |
|---|---|
| `app/layout.tsx` | Root layout: `<html lang="fa" dir="rtl">`, Vazirmatn font, `DirectionProvider` |
| `app/globals.css` | Tailwind v4 + design tokens from `DESIGN.md` §3 |
| `app/fonts/` | Vazirmatn font file, self-hosted with `next/font/local` |
| `lib/api/client.ts` | **The only way to reach data**: typed `openapi-fetch` client for `API_URL`; server-side only (adds the internal key, forwards the visitor IP) |
| `lib/api/schema.d.ts` | Generated API types — never edit by hand |
| `lib/farsiNumerals.ts`, `lib/jalali.ts`, `lib/money.ts` | Persian digits, Jalali dates, toman formatting — use for every number/date/price shown |
| `app/**/actions.ts` | Server Actions (wizard answers, OTP, accept plan, booking) — they call `lib/api/client.ts` |
| `components/ui/*` | shadcn/ui components (RTL) — our code, edit freely |
| `components/sections/*` | Page sections (hero, pillars, pay-for-results explainer, FAQ, CTA…) |
| `components/effects/*` | Heavy visuals (Three.js, GSAP scroll scenes, video) — client components loaded with `next/dynamic` |
| `lib/wizard/flow.ts` | Every wizard screen, option label and answer code per group/role (labels: `content/wizard.md`, codes: roiyan-api `docs/ENGINE.md` §1) — pure data, no fetches |
| `components/wizard/*`, `app/(flow)/tashkhis` | Wizard: `Wizard.tsx` (flow, back keeps answers, background save per screen), `OptionCards`, `WizardShell`, `PhoneGate` (OTP); session id in the httpOnly cookie `roiyan_wizard` |
| `components/plan/*`, `app/(flow)/plan/[code]` | Plan page: score card, four blocks, switches with API-computed totals (`POST /quote`), locks, sticky totals bar, print = «دانلود پلن» |
| `lib/plan/format.ts` | Price, total and score wording for the plan page (content/plan.md §2, §5, §8) |
| `components/booking/*`, `app/(flow)/rezerv` | Booking: day → time (24/7, grouped by part of day) → phone (from a plan) or phone + SMS code |
| `components/score/ScoreCard.tsx` | Score card (kit #13): big number, six bars, weakest flagged; CSS-only count-up |
| `app/(site)/*` | Marketing pages with the navbar, NIGHT footer and mobile sticky CTA (`layout.tsx`) |
| `app/(flow)/*` | Wizard, plan, booking: focused layouts, no navbar or page effects |
| `components/site/*` | Ledger section shell, NIGHT surfaces (`Night.tsx`: `NightSection`, `PageHero`, `CtaBand`, `ScanLine`, `TrustStrip`), `Navbar`, `SiteFooter`, `StickyCta`, `PillarIcon`, `Breadcrumbs`, `PriceTag`, `LandingPage`, `ServiceList`, `Faq` |
| `components/effects/hero/*` | 3D "leaky funnel scan" hero: `timeline.ts` (story), `HeroScene.tsx` (R3F + own GLSL), `HeroStage.tsx` (poster first, tier, idle + in-view mount). Poster: `npm run hero:poster` → `public/hero-poster.webp` |
| `components/home/*` | Home sections: `ScrollStory` (GSAP), `PillarGrid`, `PlanPreview` (dental example, file 11 §6) |
| `lib/device/tier.ts` | Quality tier `static / low / high` for heavy visuals; `?tier=` override for QA |
| `lib/copy/*` | Copy modules: `home`, `site` (CTA, nav, guarantees), `pillars`, `industries`, `landings`, `time` (cached month/year) |
| `content/site-config.ts` | Phone, email, address, socials, founders, e-Namad — founders fill; empty values render nothing |
| `lib/analytics.ts`, `components/site/Analytics.tsx` | `track()` events (file 20 §10); GA4/Clarity only when their IDs are set, lazy |
| `lib/api/load.ts`, `components/site/DataError.tsx` | `load()` for page sections (never blank: calm error with «رزرو تماس» + «کد پیگیری» in the log), `guard()` for Server Actions |
| `app/api/health/route.ts`, `lib/env.ts`, `instrumentation.ts` | `/api/health` (env names, API reachable, DB, catalog count, key match — never values); startup env check in the logs |
| `components/site/Navbar.tsx`, `menu-loader.ts`, `menu-data.ts`, `ServiceSearch.tsx` | Two-pane mega-menu (pillars → popular services), mobile accordion, Persian search (`lib/search.ts`); menu data arrives as a promise and fills in place |
| `components/site/FamilyGrid.tsx`, `ServiceExplorer.tsx`, `app/(site)/khadamat/[slug]` | Popular services grid; archive filter bar; `/khadamat/[slug]` resolves a pillar OR a popular service (D-101) |
| `lib/slugs.ts`, `lib/redirects.ts` | The one URL scheme for pillars, services, industries; old pillar-code addresses redirect |
| `docs/DIAGNOSIS.md`, `docs/API_GAP_REPORT.md` | Fix pack A findings (14 Dec) and what the API still lacks |
| `lib/utm.ts`, `proxy.ts` | First-touch UTM cookie; `/panel` → `/panel/login` without a staff cookie |
| `docs/MASTER_BRIEF.md`, `docs/BUILD_STATUS.md`, `docs/API_CONTRACT.md` | Build pack brief (with adaptations), what's done/next, endpoints this app uses |
| `tests/unit/*`, `e2e/*` | `npm test` (Vitest), `npm run test:e2e` (Playwright smoke; app must be running) |
| `app/panel/*` | Founders' admin panel (staff OTP login; leads, plans, prices) — not indexed |
| `app/api/revalidate/route.ts` | Webhook the API calls when catalog/prices change (secret-checked) |
| `messages/fa.json` | [Planned] static UI strings with next-intl — not installed yet; copy lives in `lib/copy/*` and `lib/wizard/flow.ts` |
| `proxy.ts` | Next.js 16 name for the old `middleware.ts` (protects `/panel`) |
| `liara.json`, `Dockerfile`, `.dockerignore` | Liara **Docker** app `roiyanfrontend`, port 3000, built in Liara's Germany location through its Docker Hub and npm mirrors; runs `.next/standalone/server.js` as user `node` |
| `lib/media.ts` | `mediaUrl(key)` → file in Liara object storage (`MEDIA_BASE_URL`) |
| `.liaraignore` | What `liara deploy` must not upload (replaces `.gitignore` for Liara — keep both in sync) |
| `scripts/prepare-standalone.mjs`, `scripts/start.mjs` | `postbuild` copies static files into `.next/standalone`; `npm start` runs the standalone server on `0.0.0.0:$PORT` |
| `.env.example` | Template for `.env.local` (no real values) |
| `refs/` | Design reference screenshots for Claude — **not committed** |

## Non-negotiable rules

1. **The API is the system of record.** This repo never connects to a database and never stores business data; everything goes through `lib/api/client.ts`.
2. **The browser talks only to roiyan.com.** Pages fetch on the server; forms use Server Actions; no API keys or tokens in client code. **Only the API calls Zarinpal, Melipayamak (SMS/OTP) and Brevo** (D-090) — never this app.
3. **No secrets in the repo.** `.env*` is git-ignored. Secrets (`API_INTERNAL_KEY`, `REVALIDATE_SECRET`) live only in Liara environment variables. Only `NEXT_PUBLIC_*` vars reach the browser, and they never hold keys. EmailJS is removed — don't reintroduce it.
4. **Prices and rules are data** from the API — never constants here. The plan engine runs in the API; this repo only displays plans and their saved price snapshot.
5. **Permissions are enforced in the API**; the UI (including `/panel`) only hides.
6. **Persian-only UI:** `dir="rtl" lang="fa"`; logical CSS properties; Persian digits; Jalali dates; «تومان» with «٬» separators; correct نیم‌فاصله. Send ISO dates and Latin digits to the API.
7. **Performance budget (D-086)** — Three.js, GSAP, 3D and video backgrounds are allowed on public pages if all of these hold:
   - a static poster or CSS gradient paints first and is the LCP element; LCP < 2.5 s on 4G;
   - heavy libraries load only on pages that use them, after first paint (`next/dynamic` with `ssr: false`, or on scroll into view); never in the root layout;
   - `prefers-reduced-motion` → static version; slow devices/connections (low memory, `saveData`) → poster or video only;
   - mobile gets a lighter version, and 3D pauses when off-screen or the tab is hidden;
   - videos: muted, `playsInline`, looped, compressed MP4 (+ WebM), with a poster, served from Liara object storage — never from `public/`;
   - wizard, phone gate, plan page and `/panel`: effects never delay taps or typing (INP < 200 ms);
   - Core Web Vitals green on mobile before release; content pages static/cached; images through `next/image`.
8. **Accessibility:** WCAG AA contrast; tap targets ≥ 44 px; `inputmode="numeric"` + `autocomplete="one-time-code"` for OTP. Action buttons (#E8962E) use dark text, never white.
9. **Honesty:** no fake urgency (countdowns, "spots left"), no fake case studies or unverified numbers.
10. **OTP limits** (3 per number per hour, 10 per IP per hour) are enforced by the API; this app forwards the visitor IP and shows the API's Persian error messages.
11. **TypeScript everywhere:** all server-side code is TypeScript on Node.js (NestJS in the API, Server Actions/route handlers here). Business logic belongs in the API, not in Next.js route handlers (D-090, D-092).
12. **Free components only:** shadcn/ui and free/MIT sources; paid kits are studied and rebuilt as our own, never copied (D-089, proposed).

## Wizard & plan essentials

- Screen 1 sets **user group** (G1 small business, G2 organization, G3 starting, G4 freelancer); screen 2 sets **role** (codes in `04_GLOSSARY_AND_CODES.md`); G4 skips screen 2.
- After each screen, a Server Action saves the answer to the API (anonymous session id).
- The API's engine does: answers → pain-tag weights → top 3 tags → core services + **needed** complements → filters (group, industry, assets) → role-bundle +1 → budget phases → outcome units only with their tracking stack → 3–5 core services. This repo renders the result.
- Quote display: 4 blocks (one-time, monthly, pay for results, your costs); "to start" and "typical month after"; ranges ≤ ±20%; validity "until end of current Persian month".
- **Role shapes wording, never price.**

## Working style (Ramin's preferences)

- Ramin is new to the terminal: explain every command in one plain sentence and say what success looks like.
- Prefer **complete replacement files** over partial edits for CSS/JS components.
- One consolidated plan before editing many files; list files to touch and acceptance criteria.
- Explain architecture-level trade-offs briefly when they matter; otherwise be concise.
- When unsure about a business rule, check the docs above or ask — don't guess prices or rules.

## Definition of done

- [ ] `npm run build` and `npm run lint` pass; no TS errors
- [ ] Works at 375 px RTL (Chrome Android, Safari iOS)
- [ ] Persian digits/Jalali dates in all new UI
- [ ] Data only through `lib/api/client.ts`; API types regenerated if the API changed
- [ ] Heavy visuals: dynamic import, poster first, reduced-motion fallback, tested on a mid-range Android over mobile data
- [ ] No secrets added; no new foreign runtime dependency without a reason (fonts, scripts and media self-hosted or on Liara)
- [ ] Analytics events added for new user actions (event list in `20_WEBSITE_WIZARD_SPEC.md` §10)
- [ ] Docs updated if a rule or data shape changed (`21_TECH_ARCHITECTURE.md`)

## Infra gotchas

- **One deploy path:** Liara only (CLI `liara deploy` or Liara's GitHub integration — pick one, never both).
- Liara builds the `Dockerfile` (`npm ci` → `npm run build`): commit `package-lock.json` and pin versions. Builds run in Liara's Germany location (`"build": { "location": "germany" }` in `liara.json`); keep one location — switching between Iran and Germany can break Liara's build cache ("unknown parent image ID"), fixed by `liara deploy --no-cache`.
- Keep `output: "standalone"` in `next.config.ts`: the Docker image runs only `.next/standalone`. After adding files the server needs at runtime (outside `public/` and `.next/static`), check `docker build` still works.
- The app runs as a Liara Docker app in a private network with roiyanbackend (the console shows `my-network`): `API_URL=http://roiyanbackend:3000` (the API's app name as host) — [VERIFY] with `/api/health`; if it says unreachable, use `https://roiyanbackend.liara.run` (later `https://api.roiyan.com`).
- The build must not depend on runtime env vars: anything that reads the API at request time goes inside `<Suspense>` and calls `await connection()` (or uses `"use cache"` with revalidation). Env vars set in Liara are read when the app starts — changing them needs a restart, not a redeploy.
- Pre-launch: the whole site is `noindex` (`app/layout.tsx` metadata + `app/robots.ts`). Remove both on launch day.
- roiyan.com DNS is managed externally → to connect a domain or subdomain to a Liara app, add the records Liara's panel shows at the DNS provider.
- Local development: run roiyan-api (`npm run start:dev`, port 4000) and set `API_URL=http://localhost:4000` + the same `API_INTERNAL_KEY` in `.env.local`; or `USE_MOCK_API=true` for the sample data in `lib/api/mock.ts` (remove before launch).
- API paths and types come from roiyan-api's OpenAPI: `lib/api/schema.d.ts` is generated by `npm run api:types` — never edit it. Catalog reads are cached with `cacheTag("catalog")`; roiyan-api calls `app/api/revalidate/route.ts` (secret-checked) after price changes. Plan pages are never cached.
- Server Actions that call the API pass the visitor: `apiClient(await visitor())` — the API needs the visitor IP for OTP limits (D-048). API errors carry a Persian `message`; show it with `apiErrorMessage(error)`.
- Next.js is pinned to 16.5.1 or later: 16.0–16.4.4 have a critical security advisory (registry advisory for next), and Next's build refuses to finish on an affected version.