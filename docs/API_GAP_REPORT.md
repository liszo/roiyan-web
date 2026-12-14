# API_GAP_REPORT — what roiyan-web needs vs what roiyan-api exposes

> Fix pack A, phase 3. **Date:** 2026-12-14. Checked against roiyan-api source and a local run (OpenAPI → `lib/api/schema.d.ts`). P0 = a public page is blank without it · P1 = wizard/plan/booking · P2 = panel/payments.

| Endpoint | Front end expects | Back end today | Verdict | Priority |
|---|---|---|---|---|
| GET /v1/health (and /health) | `{status, db, storage, uptimeSeconds}` | ✓ (`/health` redirects since 14 Dec) | OK | P0 |
| GET /v1/catalog/pillars | Pillar[] with `slug` = lib/copy/pillars | ✓ public | OK | P0 |
| GET /v1/catalog/services?group= | Service[] (`oneTime`/`monthly` Money) | ✓ public | OK | P0 |
| GET /v1/catalog/services/{code} | Service, 404 unknown | ✓ public | OK | P0 |
| GET /v1/catalog/units | enabled OutcomeUnit[] | ✓ public | OK | P0 |
| GET /v1/catalog/bundles | Bundle[] | ✓ public | OK | P1 |
| GET /v1/catalog/featured (+ /:slug) | popular-service families (Prompt C) | — | MISSING → being built | P0 for the new menu |
| GET /v1/wizard/config | role defaults, budget bands, otp | ✓ (internal key) | OK | P1 |
| wizard sessions (POST, PATCH, GET, complete) | per API_CONTRACT | ✓ | OK | P1 |
| POST /v1/otp/request | `{sentTo, resendAfterSeconds}` | ✓ | OK | P1 |
| plans (GET, quote, events, accept) | per API_CONTRACT | ✓ | OK | P1 |
| bookings (slots, create) | per API_CONTRACT | ✓ | OK | P1 |
| Public config with `paymentEnabled` | show deposit exit only when Zarinpal is live (D-081) | setting exists for the panel; not in a public response | MISSING | P1 (not needed while payments are off) |
| «هزینه‌های شما» bands | fourth plan block | not modelled | MISSING | P1 |
| `service` interest on wizard sessions | carry `?service=` from service pages | strict answers schema rejects it | MISSING | P1 |
| case studies (list, by slug) | `/nemoone-kar` | — | MISSING | P2 (no real cases yet) |
| GET /v1/catalog/industries | — | — | NOT NEEDED: industries are front-end copy (`lib/copy/industries.ts`) | — |
