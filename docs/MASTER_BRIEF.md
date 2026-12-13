# ROIYAN — MASTER BRIEF

> From the front-end build pack (Prompt 0), saved here so every session reads it. **Adaptations for this repo (decided 2026-12-13 by Ramin) override the text below where they differ:**
>
> 1. **Deploy:** Liara **Docker** app (`Dockerfile`, `liara.json` platform `docker`, port 3000, build location Germany) — not platform "next" (proposed D-098).
> 2. **Art direction — hybrid:** DESIGN.md §12 «دفتر گزارش» (Ledger) rules govern PAPER reading and conversion pages (wizard, plan, booking, panel, service lists); the NIGHT stage, 3D hero, scroll story and CTA bands from §6 below are used on marketing pages (DESIGN.md §12.12).
> 3. **Data:** the real `roiyan-api` exists and is the source; `USE_MOCK_API=true` only for the small sample in `lib/api/mock.ts`. No in-memory fake engine.
> 4. **Deferred packages:** next-intl (copy lives in typed modules `lib/copy/*`, `lib/wizard/flow.ts`), react-hook-form + Zod (forms are small, validated by the API), Motion, drei, Lenis — add only when a page needs them, with a stated reason.
> 5. **OTP resend timer** comes from the API (`settings.otp`, 120 s today), not 60 s.
> 6. **Visitor IP** is forwarded as `x-client-ip` (trusted by the API only with the internal key), not `X-Forwarded-For`.

# ROIYAN — MASTER BRIEF (read this before every task)

## 1. Mission
Build roiyan.com: a Persian-only, RTL, mobile-first marketing + product site for Roiyan (رویان), an Iran-market growth agency. Its core is a 9-screen diagnostic wizard that produces a personalized, priced plan. The site must (a) look unlike any template — a visually special, modern, cinematic experience built with Three.js and GSAP — and (b) be an excellent conversion machine: every screen moves a small-business owner toward "start the free diagnosis" or "book a call".
Both goals are non-negotiable and compatible: spectacle is spent only where it explains Roiyan's story, and never on the conversion screens (wizard, phone gate, plan page, panel).

## 2. Read first, every session
CLAUDE.md, DESIGN.md, docs/BUILD_STATUS.md (if present), then the docs/ files the task needs. docs/10 (catalog) and docs/11 (pricing rules) are the only source of prices and pricing logic. docs/20 is the wizard/plan spec. docs/12 holds personas and the 13 industries. docs/53 holds legal-page requirements. Cite the file/section when you rely on it. If two docs conflict, say so and follow docs/03_DECISION_LOG.md (newest Accepted decision).

## 3. Stack (fixed)
Next.js 16 (App Router, Turbopack), TypeScript strict, Tailwind v4, shadcn/ui in RTL mode (we own and edit the components), next-intl (locale "fa" only), react-hook-form + Zod, Motion, GSAP + @gsap/react (ScrollTrigger; SplitText only by WORD), Three.js + @react-three/fiber + drei, Lenis (optional, public marketing pages only), Playwright + Vitest. Node 22. Hosting: Liara only (platform "next", one deploy path). No WordPress, no EmailJS, no Google Fonts, no foreign runtime dependencies for core function.
Free/MIT components only. Paid kits (Aceternity Pro, shadcnblocks Pro, SceneAI, Scrolltide, etc.) may be studied from public demos but are rebuilt from scratch — never copied.

## 4. Architecture rules (from CLAUDE.md — all binding)
- The API (`roiyan-api`, NestJS) is the system of record. This repo has no database and no business data. All data goes through `lib/api/client.ts` (server-only, openapi-fetch). Until the API exists, `USE_MOCK_API=true` serves typed mock data from `lib/api/mock/`. Mock data is seeded from docs/10 and docs/11 (53 services, 8 outcome units, 9 bundles, pain tags, role defaults) and is deleted/disabled before launch. No component imports mock data directly.
- The browser talks only to roiyan.com. Pages fetch on the server; forms use Server Actions. No keys or tokens in client code. Only the API calls Zarinpal, Melipayamak (SMS/OTP) and Brevo — never this app.
- Prices, rules, unit definitions, validity dates come from the API/mock. NEVER hard-code a price or a month name. "Valid until the end of the current Persian month" is computed (lib/jalali.ts) or provided by the API.
- The plan engine is in the API. The front end renders the saved plan version and its price snapshot; client-side it may only sum already-calculated item prices for instant toggle feedback, and the server response always wins.
- Payment exit is behind a flag from the API config (`paymentEnabled`, default false until e-Namad/Zarinpal are live — D-081). When false: exits are «رزرو تماس» and «دانلود پلن» only.
- Maintain `docs/API_CONTRACT.md`: every endpoint, request and response shape this front end needs (so the back-end developer can build to it). Update it whenever you add a call.
- Persian-only UI, `dir="rtl" lang="fa"`, logical CSS properties only, Persian digits and Jalali dates in UI (ISO + Latin digits in data), «تومان» with «٬», correct نیم‌فاصله, «» quotes. Phone numbers displayed LTR; stored as 09xxxxxxxxx (accept Persian/Arabic digits in input and normalize).
- TypeScript everywhere; business logic never in Next.js route handlers.

## 5. Honesty rules (hard)
No invented numbers, statistics, testimonials, client names or case studies — not even as "examples" styled like real ones. Illustrative figures must come from docs (e.g. the dental-clinic worked example in docs/11 §6) and be labelled «نمونه» / «مثال». No countdowns, "only N spots left", fake live counters. No superlatives («بهترین», «شماره یک»). No guaranteed results — the only guarantees are the three in docs/11 §8. Month-end price validity is the only urgency device. Animated numbers must be real or clearly labelled examples.

## 6. Art direction — "The Diagnostic Lab" (آزمایشگاه تشخیص)
Concept: Roiyan is a diagnostician. The site feels like a calm, precise instrument that scans a business, finds the leak, seals it, and measures the result. Story motif used everywhere: **scan → leak → fix → result**.
- Two surfaces. NIGHT (`--color-night` #0B1F1E, with deep-teal aurora gradients) is the stage for the hero, pay-for-results, CTA bands and score reveals. PAPER (`--color-bg` #F6F8F7 / white cards) is for reading and conversion screens. Sections hand over between them with a luminous seam or a clip-path wipe, and the page background colour can shift with scroll.
- Colour: brand teal #0F5C5A family carries all light, glow and depth; the action amber #E8962E is RESERVED for (1) the single primary action per screen-height (dark ink text, never white) and (2) "the leak" point in scenes. Never purple, blue, pink or rainbow gradients. Tokens only (DESIGN.md §3).
- Type: Vazirmatn only. Display headlines fluid (≈ clamp(2.25rem, 6.5vw, 5.5rem)), weights 800–900 for hero numbers and display, 700 headings, 400 body, line-height 1.15–1.3 display and 1.8–2.0 body, no letter-spacing on Persian. Numbers huge, tabular, Persian digits. Maximum 5 distinct sizes per page.
- Shape: pill buttons/chips/toggles, 12 px cards, 10 px inputs, hairline borders, brand-tinted layered shadows (never pure black), subtle static SVG grain and brand-tint dot grids as texture.
- Effects are wanted and used with intent (DESIGN.md §13): teal-tinted glass (blur 12–20 px + hairline + inner highlight) only over something real; glow = a light source meaning "live/scanning/here"; conic/animated borders only for real waiting states; liquid fills on ghost buttons and option selection; small brand-colour bursts only for earned moments (OTP verified, plan ready, booking confirmed). One signature effect per screen-height. If you cannot name an effect's job, delete it.
- Signature moments (the "wow budget" — spend it here, nowhere else): (1) home hero 3D scan scene; (2) pinned scroll story scan→leak→fix→result; (3) plan-ready reveal (score count-up + weakest-pillar glow); (4) night CTA band with scan-line; (5) page-transition scan line (subtle, never blocks navigation); (6) desktop-only cursor "scan lens" in the hero. Everything else is quiet and perfectly crafted: precise spacing, confident type, fast, tactile press states.
- Directional rules for RTL: light sweeps travel right → left; arrows ←, at the end of the label; progress fills from the right; horizontal scrolling lists start at the right. Persian text effects split by WORD, never letter.

## 7. Motion engine rules
- Easing tokens from DESIGN.md §3. UI micro-interactions 150–250 ms; section reveals 600–1000 ms; stagger by word/row.
- CSS first; Motion for component transitions; GSAP for timelines and ScrollTrigger; Three.js only inside dedicated scene components in components/effects/.
- GSAP: `useGSAP` with scope; `gsap.matchMedia()` branches for (prefers-reduced-motion), (max-width: 767px), (min-width: 768px); kill triggers on unmount; no pinned horizontal scrolling on mobile; never hijack scroll in wizard, plan, booking or panel. Lenis only on marketing pages, synced to ScrollTrigger, disabled for reduced motion and on touch if it hurts INP.
- Animate transform, opacity, filter only. Nothing flashes more than 3×/s. Contrast AA at every frame.
- Every hover effect also runs on :focus-visible and :active (touch-first). Press feedback must be visible on a phone (≥120 ms).
- `prefers-reduced-motion` → final static state, no scroll scenes, poster instead of 3D.

## 8. 3D rules (D-086 performance budget, CLAUDE.md rule 7)
At most ONE Three.js scene or video background per page. A static poster (WebP/AVIF) paints first and is the LCP element; LCP < 2.5 s on 4G. The scene loads via next/dynamic (ssr:false) only after first paint (requestIdleCallback) and only when in view (IntersectionObserver); it pauses when off-screen or when the tab is hidden; geometries/materials/textures disposed on unmount. A quality tier from lib/device/tier.ts ('static' | 'low' | 'high') decides: reduced-motion, saveData, 2g/3g, deviceMemory ≤ 2, low hardwareConcurrency, or a 1-second FPS probe below ~40 fps → 'static' (poster only) or 'low' (DPR 1, ~600 instances, no post-processing). 'high': DPR ≤ 1.5, instancing, no heavy post-processing (fake bloom with additive sprites; real bloom only if frame time allows). Use drei PerformanceMonitor for adaptive downgrade. Write our own GLSL; no Shadertoy or non-commercial-licensed code. No text inside 3D. Videos: muted, playsInline, loop, MP4+WebM with poster, served from Liara object storage, never from public/. Never in the root layout.

## 9. Conversion UX principles (apply on every page)
1. One primary action per screen-height: «شروع تشخیص رایگان» (action colour, dark text). Secondary: «رزرو تماس».
2. Reduce risk beside every primary CTA with true micro-copy only: «رایگان · حدود ۴ دقیقه · بدون تعهد».
3. Every public page ends with a context-aware CTA band; links carry context to the wizard (`/tashkhis?g=G1`, `?industry=`, `?service=`, `?utm_*` preserved).
4. Mobile: sticky bottom CTA after the hero (one sticky bar per screen — wizard and plan have their own).
5. Proof without inventing: show *how we measure* (baseline → tracking stack → monthly report), open toman prices with validity, the three guarantees, real founders. Real cases appear only when they exist.
6. Speed to lead: confirmations say «همکار ما در ساعات کاری تا ۲ ساعت تماس می‌گیرد؛ خارج از ساعات کاری، ظرف یک روز کاری» (docs/30 §4, Q71 default).
7. Resilience (Iran reality): if the API or OTP fails, show a calm Persian error with the phone number and «رزرو تماس» — never a dead end. Pages must not depend on foreign servers (self-hosted font and media). GA4/Clarity load lazily and must never block anything.
8. Accessibility: WCAG AA, targets ≥ 44 px, visible focus, labelled inputs, `inputmode="numeric"` + `autocomplete="one-time-code"` for OTP, keyboard operable, semantic landmarks, skip link.

## 10. Copy workflow
For every page, write `content/<page>.md` (or a typed content module) FIRST: real Persian, «شما» voice, plain and direct, problems and outcomes (not service names), no superlatives or promises, `[TODO: …]` where a fact is missing. Run the `lahne-man` skill over new copy and list what it changed. Pillars are written as problems («مشتری‌ها برنمی‌گردند»), prices always with inclusions and «معتبر تا پایان [ماه]». Organizations: more formal («سازمان شما», «سطح بلوغ»). Starters: encouraging («راه‌اندازی»). Use «سرنخ» not «لید» in public copy.

## 11. Working method
Plan briefly (list files to touch + acceptance criteria), then execute without asking questions unless blocked by a missing human input (then add a `[TODO]` and continue). Use the `impeccable` skill for polish and `frontend-design` for aesthetic decisions. Do not build "candidate labs" — choose the best option, ship it, and self-critique once. Keep `docs/BUILD_STATUS.md` updated (done / in progress / next / open TODOs) so any new session can resume. Commit-sized, complete files (prefer full replacement files over partial edits for components).
Definition of done for every task: `npm run build` and `npm run lint` pass; no TS errors; checked at 375 px and 1280 px in RTL; Persian digits/Jalali dates; data only via lib/api/client.ts; no secrets; heavy visuals follow §8; analytics events added (docs/20 §10); honesty rules respected; docs/API_CONTRACT.md updated.
Final report format: (1) what you built (routes/components), (2) files changed, (3) deviations from docs and why, (4) open [TODO]s needing a human, (5) how a NON-TECHNICAL reviewer can test it on a phone — plain steps, what success looks like.
