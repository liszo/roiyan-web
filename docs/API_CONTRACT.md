# API_CONTRACT — what roiyan-web calls

> Every roiyan-api endpoint this front end uses (MASTER_BRIEF §4). Shapes come from the API's OpenAPI → `lib/api/schema.d.ts` (`npm run api:types`). All calls are server-side through `lib/api/client.ts` with `x-internal-key`; visitor calls add `x-client-ip` and `x-client-user-agent`. Errors: `{ statusCode, code, message (Persian), retryAfterSeconds? }`. **Updated:** 2026-12-14 (popular services, health path, slug scheme).

| Method & path | Used by | Cache | Notes |
|---|---|---|---|
| GET `/v1/catalog/pillars` | `/test`, (future) archive | `use cache`, tag `catalog`, hours | Pillar `slug`s must equal `lib/copy/pillars.ts` (navbar renders without the API) |
| GET `/v1/catalog/services?group=` | `/khadamat`, `/khadamat/[pillar]` | same | `Service.oneTime` / `monthly` are `Money {min,max}`; max null = «از» |
| GET `/v1/catalog/services/{code}` | `/khadamat/[pillar]/[service]` | same | 404 → page not found; code in URL is lower-case (`pm3`) |
| GET `/v1/catalog/units` | `/natije-mehvar`, H service pages | same | Only enabled units (U7 off) |
| GET `/v1/catalog/bundles` | `/khadamat` (bundles section) | same | |
| GET `/v1/catalog/featured?group=` | navbar menu + search, `/khadamat`, pillar pages, landing pages, sitemap | same | 16 popular services; `from {oneTime, monthly, hasResultsPricing}` = lowest whole-service member price (per-unit prices excluded); `memberCount` for the group |
| GET `/v1/catalog/featured/{slug}?group=` | `/khadamat/[slug]` (popular service) | same | + `members: Service[]` in the family's order (first = usual start); 404 unknown |
| GET `/v1/health` (`/health` → 307) | `/api/health` on this app | none | `{status, db, storage, uptimeSeconds}` |
| GET `/v1/wizard/config` | `/tashkhis`, `/rezerv` | same | role defaults, budget bands, `otp {resendSeconds, length}` |
| POST `/v1/wizard/sessions` | wizard first save | none | body `{ answers, utm? }` → `{ id }` (cookie `roiyan_wizard`) |
| PATCH `/v1/wizard/sessions/{id}` | wizard each screen | none | body `{ screen, answers }`; 404/409 → new session |
| GET `/v1/wizard/sessions/{id}` | resume after refresh | none | null if completed |
| POST `/v1/otp/request` | phone gate (`lead`), booking (`booking`) | none | limits 3/number/h, 10/IP/h (D-048) |
| POST `/v1/wizard/sessions/{id}/complete` | phone gate | none | `{ name, phone, code, company?, smsConsent }` → `{ planCode }` |
| GET `/v1/plans/{code}` | `/plan/[code]` | none | never cached |
| POST `/v1/plans/{code}/quote` | plan switches | none | `{ disabled: key[] }` → `{ items, totals }` (server wins) |
| POST `/v1/plans/{code}/events` | plan page | none | `plan_viewed`, `plan_toggled`, `plan_pdf`, `exit_clicked` |
| GET `/v1/bookings/slots` | `/rezerv` | none | 24/7, 20-min slots (D-080) |
| POST `/v1/bookings` | `/rezerv` | none | from a plan: `{ planCode, phone, slotStart }`; otherwise `{ name, phone, code, slotStart }` |
| → POST `/api/revalidate` (this app) | called by the API | — | secret-checked; `{ tag: "catalog" }` |

## URL slug scheme (lib/slugs.ts)

| Address | Slug source |
|---|---|
| `/khadamat/{slug}` | a pillar (`pillars.slug`, mirrored in `lib/copy/pillars.ts`) **or** a popular service (`featured_services.slug`); unique across both — the API seed refuses a clash (`checkFeatured`) |
| `/khadamat/{pillar-slug}/{code}` | catalog service, code in lower case |
| `/sanat/{slug}` | industries (`lib/copy/industries.ts`) |
| `/khadamat/pm`, `/khadamat/PM` … | 308 → pillar slug (`lib/redirects.ts`) |

## Needed from the API (not there yet)

| Need | For |
|---|---|
| `paymentEnabled` in a public config response | show the deposit exit only when Zarinpal is live (D-081); today it is always hidden |
| «هزینه‌های شما» bands on plan items or totals | the fourth plan block (file 11 §6) |
| A field for `?service=` interest on wizard sessions | carry service context from service pages |
| `case_studies` (list + by slug, permissioned only) | `/nemoone-kar` (prompt 9) |
| Staff OTP login + session (`/v1/panel/*` exists) | `/panel` (prompt 10) |
| Editing popular services in `/panel` (`GET /v1/panel/catalog/featured` is read-only today) | founders change labels/groupings without a deploy |
