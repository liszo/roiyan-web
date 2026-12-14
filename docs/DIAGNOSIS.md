# DIAGNOSIS — routes blank or failing on roiyanfrontend.liara.run

> Fix pack A, phase 1. **Date:** 2026-12-14 (23 Azar 1405). The live apps can't be reached from the build session (network allowlist), so live-only causes are marked **PENDING** until the founder's browser checks (/api/health, /v1/health, /v1/catalog/pillars) and Liara logs come back. Everything else was tested against the real roiyan-api and PostgreSQL locally, in production mode (`npm run build` + `npm start`).

## Reported

Home works; `/khadamat`, `/khadamat/marketing`, `/kasb-o-kar` "show nothing or an error".

## Hypotheses

| # | Hypothesis | Verdict | Evidence | Side |
|---|---|---|---|---|
| m | **Liara runs an older upload** that has no `/khadamat` or `/kasb-o-kar` | **PENDING — most likely** | Both routes were added in commit `70d97df` (12 Dec); `/kasb-o-kar` makes **no** API call (`components/site/LandingPage.tsx` has no data import), so it can only fail if it doesn't exist in the running build | Deploy |
| a | API_URL / USE_MOCK_API wrong or unset on Liara | PENDING | Now visible at `/api/health` → `env.apiUrlKind`, `env.missing`, `api.reachable`, `hints` | Front config |
| a2 | Private-network hostname `http://roiyanbackend:3000` doesn't resolve on network `my-network` | PENDING | `/api/health` → `api.error` says `unreachable (…ENOTFOUND…)` if so; fallback: `API_URL=https://roiyanbackend.liara.run` | Front config |
| b | API_INTERNAL_KEY mismatch | RULED OUT for these pages | Catalog routes are public in roiyan-api (`src/app.setup.ts` description; `@Public` on catalog); a mismatch only breaks the wizard/booking. `/api/health` → `api.internalKey` | — |
| c | Back end has only a health route | RULED OUT | roiyan-api has pillars, services, services/:code, units, bundles, wizard, otp, plans, bookings, panel controllers | — |
| d | Database empty (seed never run) or unreachable | PENDING | `/v1/health` → `db`; `/v1/catalog/pillars` → `[]` = empty. **Mitigated:** the API now adds missing catalog rows on every start (`docker-entrypoint.sh`) | Back |
| e | Pages fetch the API at build time | RULED OUT | `npm run build` passes without `.env.local`; catalog data is read after `connection()` inside `<Suspense>`; `generateStaticParams` uses local pillar copy | — |
| f | Slug mismatch (`marketing` vs `PM`) | RULED OUT | API seed slugs (`src/db/seed/catalog.ts`) = `lib/copy/pillars.ts` (unit test `tests/unit/infra.test.ts`); old code addresses now redirect (`lib/redirects.ts`) | — |
| g | Cache keeps an error/empty response | RULED OUT | Next.js doesn't store a thrown result from a `"use cache"` function, so the next request tries the API again | — |
| h | Response shape mismatch | RULED OUT | Types generated from the API's OpenAPI; 158 pages crawled against the real API: all OK | — |
| i | Errors hidden → blank page | **CONFIRMED (fixed)** | `lib/api/client.ts` had **no timeout**: an API that never answers kept the Suspense skeleton (an empty box) up indefinitely; a failure replaced the whole page with the generic error. Now: 10 s limit, section-level `DataError` with «رزرو تماس», logged with endpoint/status/ref | Front |
| j | Docker runtime (standalone, HOSTNAME, PORT, memory) | Partly PENDING | standalone ✓, `HOSTNAME=0.0.0.0` ✓, port 3000 ✓ (`Dockerfile`, `liara.json`). No heap limit for a 0.5 GB container → added `NODE_OPTIONS=--max-old-space-size=320` to both images. Look for `exit code 137` / `Killed` in Liara logs | Both |
| k | Production-only runtime error | RULED OUT locally | Production build crawled with `npm run check:links`: 158 pages, 0 console errors | — |
| l | `proxy.ts` intercepting routes | RULED OUT | Matcher excludes `_next`, `api`, static files; it only redirects `/panel*` without a staff cookie | — |
| n | Health check address | **CONFIRMED (fixed)** | The API's health check was only at `/v1/health`; `/health` returned 404. `/health` now redirects to `/v1/health` | Back |

## What is NOT broken

Slugs, response shapes, build-time independence, the catalog endpoints, the proxy, the standalone Docker setup. The home page and every static page work without the API.

## Fixes made (2026-12-14)

Front: API timeout + `ApiCallError`; `DataError` per section and a better page error (both with «رزرو تماس», phone when set, «کد پیگیری»); calm messages from Server Actions when offline (`guard()`); `/api/health`; startup env check (`instrumentation.ts`, names only); `lib/slugs.ts` + redirects; Docker heap limit + HEALTHCHECK; `npm run check:links`; route smoke tests.
Back: `/health` → `/v1/health`; seed missing rows on start; heap limit + HEALTHCHECK.
