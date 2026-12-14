# BUILD_STATUS — roiyan-web

> Keep this current so any session can resume (MASTER_BRIEF §11). **Updated:** 2026-12-13 (22 Azar 1405) after build pack prompts 1–4.

## Audit (prompt 1A)

| Item | State |
|---|---|
| Next.js | 16.5.1 (pinned ≥ 16.5.1, security advisory on ≤ 16.4.4) · React 19.3 · TypeScript · Tailwind v4 |
| Deploy | Liara **Docker** app `roiyanfrontend`, port 3000, Node 22, build location Germany, `output: "standalone"`, `npm start` → `scripts/start.mjs` |
| Data | Real `roiyan-api` via `lib/api/client.ts` (openapi-fetch, server-only, internal key, `x-client-ip`) |
| Secrets in git | None (`.env*` ignored; `.env.example` has no values) |
| Fonts / foreign scripts | Vazirmatn self-hosted; no Google Fonts; GA4/Clarity only if IDs set, `lazyOnload` |
| Old content | No UAE-era copy, no EmailJS |
| Security | `npm audit`: 0 vulnerabilities (fixed transitive advisories via the `shadcn` CLI on 2026-12-13) |
| Pre-launch | Whole site `noindex` (layout metadata + robots `disallow: /`); flip `LAUNCHED` in `app/robots.ts` on launch day |

## Done

- **Money path (2026-12-12):** wizard `/tashkhis` (G1–G4, phone gate, OTP), plan `/plan/[code]` (toggles, locks, totals, print), booking `/rezerv`.
- **Prompt 1:** route skeleton for every docs/21 §4 route; `(site)` and `(flow)` route groups; skip link, viewport, metadata base; `robots`, `sitemap`, `manifest`, `global-error`; `lib/jalali` month-end (leap years), `lib/money` short/range forms, `lib/phone`, `lib/utm` + first-touch cookie in `proxy.ts`; `/panel` guard; `lib/device/tier.ts`; `lib/analytics.ts` + lazy GA4/Clarity; `content/site-config.ts`; Vitest (14 tests) + Playwright smoke (5 tests × phone/desktop).
- **Prompt 2 (partial):** NIGHT surfaces (aurora, grain, seam), `ScanLine`, `CtaBand`, `PageHero`, `TrustStrip`, `PillarIcon` ×6 (draw-in), `Breadcrumbs` (+ JSON-LD), `PriceTag`, `ServiceList`, `LandingPage`; existing kit (buttons, option cards, switch, score card).
- **Prompt 3:** navbar (transparent → teal glass, mega-menu of six pillars as problems, buyer-groups menu, mobile full-screen sheet with focus trap and pinned CTA), NIGHT footer (four columns, contact from site-config, e-Namad slot, validity line), mobile sticky CTA that hides near the CTA band and footer.
- **Prompt 4:** home with the 3D «leaky funnel scan» hero (R3F + own GLSL, poster first, tier-aware, idle + in-view mount, pause off-screen, disposal, `?tier=` QA override), leak mirror, GSAP scroll story (SVG funnel), pillar bento with pointer light, live sample plan (file 11 §6), pay-for-results band (file 11 §3 example + three guarantees), groups, industries row, how we measure + founders + T-72, FAQ (10, FAQPage JSON-LD), closing CTA band.

- **Fix pack A (14 Dec):** see `docs/DIAGNOSIS.md`, `docs/API_GAP_REPORT.md`. API timeout, section error states, `/api/health`, startup env check, `lib/slugs.ts`, Docker heap limit + HEALTHCHECK, `npm run check:links` (278 pages OK locally), route tests.
- **Fix pack C (14 Dec):** 16 popular services (API table `featured_services`, seed, `/v1/catalog/featured[/slug]`, panel read-only list); two-pane mega-menu with Persian search; mobile accordion; `/khadamat` with popular grid, filter bar (pillar, group, model, search; URL-synced), all services, bundles; `/khadamat/[slug]` = pillar or popular service; landing pages show the group's popular services; sitemap lists them. H services now show «پایه … + هر نتیجه …» everywhere (was «قیمت پس از تشخیص»).

## Next (build pack order)

1. Prompt 9 legal pages `/qavanin` `/harim` `/bazgasht` — **launch blocker** (e-Namad/Zarinpal; the phone gate links `/harim`).
2. Prompt 7: landing copy decks + bundles per group; `/natije-mehvar` calculator.
3. Prompt 8: service content records (53), filters/search on `/khadamat`, industry FAQs.
4. Prompt 9: `/darbare`, `/tamas` with real details, error states with phone, booking `.ics`.
5. Prompt 10: `/panel` (staff OTP login, leads, plans, prices).
6. Prompt 2 remainder: kit page for NIGHT components, OTP 6-box input, Burst on earned moments, page-transition scan line, desktop scan-lens cursor.
7. Prompts 11–12: Lighthouse on throttled 4G, a11y audit, security headers/CSP, launch hardening, wow pass.

## Open TODOs needing a human

| # | What | Where |
|---|---|---|
| 1 | Final home headline approved by both founders (D-083) — current is the pack's draft | `lib/copy/home.ts` → `hero.title` |
| 2 | Phone, SMS number, email, address, Bale/Telegram/Instagram, founders (names, roles, bios, photos), e-Namad badge | `content/site-config.ts` |
| 3 | Legal texts reviewed (Q61) | prompt 9 |
| 4 | Wording review: industries, landings, pillar problem lines, guarantees in Persian, wizard screen-5 options | `lib/copy/industries.ts`, `landings.ts`, `pillars.ts`, `site.ts`, `lib/wizard/flow.ts` |
| 5 | «حدود ۴ دقیقه» in the trust strip — measure on real runs before launch | `lib/copy/site.ts` |
| 6 | T-72 pilot offer: discount amount (> 20 % needs both founders) — the site shows no number | `lib/copy/home.ts` |
| 7 | New launch date (D-094 date passed); monthly price review so prices match the current month | docs 41/42 |
| 8 | Engine review: an organization with one problem scored «۵ از ۵»; most catalog ranges are wider than ±20 % | roiyan-api |
| 9 | «هزینه‌های شما» data (ad/SMS bands) not modelled in the API yet; plan shows only the explanation | roiyan-api |
| 11 | Review the 16 popular services: names, problem and outcome lines, groupings (D-101); decide whether to add groups for the 13 services in none (e.g. AI assistant/phone AU5–AU6; organisation SY1/SY2/SY5/SY9; marketplaces PM7; win-back PM8) | roiyan-api `src/db/seed/featured.ts` |
| 12 | Custom domains `roiyan.com` + `api.roiyan.com` before the `liara.run` addresses expire (~28 Azar) | Liara + DNS |
| 10 | GA4 / Clarity IDs (optional; filtered in Iran) | Liara env `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_CLARITY_ID` |

## Deviations from the pack (and why)

- Docker instead of platform "next" (Ramin, 2026-12-13); hybrid direction instead of a full switch (Ramin).
- next-intl, react-hook-form/Zod, Motion, drei, Lenis not installed yet — no page needs them; copy is in typed modules.
- Hero buttons: G1 uses the action colour, G2 the night ghost button — one primary per screen-height (DESIGN.md §5 rule 3).
- Scroll story keeps the drawing in view with CSS `sticky` (GSAP drives progress), no ScrollTrigger pin — same effect, nothing to unpin on resize.
- Service pages are fully dynamic (the Docker build cannot reach the API); data is cached for hours with tag `catalog`.
- `?service=` on the wizard is not stored yet (the API's answer schema has no field for it).
- `notFound()` inside a streamed page answers 200 with a noindex 404 page (Next.js streaming); real 404 status only for routes resolved before streaming.
