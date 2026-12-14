// Redirects loaded by next.config.ts. This file must import NOTHING (next.config can't resolve app modules).
// A unit test checks these slugs equal lib/copy/pillars.ts, so they can't drift.

export const PILLAR_SLUG_BY_CODE = {
  GA: "tahlil-roshd",
  SY: "system-sazi",
  AU: "automation",
  DS: "rahkar-digital",
  PM: "marketing",
  VB: "brand",
} as const;

/** Old pillar-code addresses → slugs: /khadamat/pm and /khadamat/PM → /khadamat/marketing. */
export const legacyRedirects = Object.entries(PILLAR_SLUG_BY_CODE).flatMap(([code, slug]) =>
  [code.toLowerCase(), code].map((old) => ({ source: `/khadamat/${old}`, destination: `/khadamat/${slug}`, permanent: true })),
);
