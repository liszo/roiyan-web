# API_CONTRACT — what roiyan-web calls

> Every roiyan-api endpoint this front end uses (MASTER_BRIEF §4). Shapes come from the API's OpenAPI → `lib/api/schema.d.ts` (`npm run api:types`). All calls are server-side through `lib/api/client.ts` with `x-internal-key`; visitor calls add `x-client-ip` and `x-client-user-agent`. Errors: `{ statusCode, code, message (Persian), retryAfterSeconds? }`. **Updated:** 2026-12-13.

| Method & path | Used by | Cache | Notes |
|---|---|---|---|
| GET `/v1/catalog/pillars` | `/test`, (future) archive | `use cache`, tag `catalog`, hours | Pillar `slug`s must equal `lib/copy/pillars.ts` (navbar renders without the API) |
| GET `/v1/catalog/services?group=` | `/khadamat`, `/khadamat/[pillar]` | same | `Service.oneTime` / `monthly` are `Money {min,max}`; max null = «از» |
| GET `/v1/catalog/services/{code}` | `/khadamat/[pillar]/[service]` | same | 404 → page not found; code in URL is lower-case (`pm3`) |
| GET `/v1/catalog/units` | `/natije-mehvar`, H service pages | same | Only enabled units (U7 off) |
| GET `/v1/catalog/bundles` | (prompt 7, not yet rendered) | same | |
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

## Needed from the API (not there yet)

| Need | For |
|---|---|
| `paymentEnabled` in a public config response | show the deposit exit only when Zarinpal is live (D-081); today it is always hidden |
| «هزینه‌های شما» bands on plan items or totals | the fourth plan block (file 11 §6) |
| A field for `?service=` interest on wizard sessions | carry service context from service pages |
| `case_studies` (list + by slug, permissioned only) | `/nemoone-kar` (prompt 9) |
| Staff OTP login + session (`/v1/panel/*` exists) | `/panel` (prompt 10) |
