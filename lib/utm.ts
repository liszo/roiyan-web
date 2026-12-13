// First-touch UTM: the first campaign that brought a visitor is kept in a first-party cookie for 30 days,
// so a visitor who lands from an SMS link, browses, and starts the wizard later is still attributed.
// Read on the server (wizard page) and sent with the first wizard save.

export const UTM_COOKIE = "roiyan_utm";
export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
export const UTM_MAX_AGE = 60 * 60 * 24 * 30;

export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>;

/** Picks utm_* values from search params (strings only, trimmed, max 200 chars each). */
export function pickUtm(params: Record<string, string | string[] | undefined> | URLSearchParams): Utm {
  const get = (k: string) => (params instanceof URLSearchParams ? params.get(k) : params[k]);
  const out: Utm = {};
  for (const k of UTM_KEYS) {
    const v = get(k);
    if (typeof v === "string" && v.trim()) out[k] = v.trim().slice(0, 200);
  }
  return out;
}

export function encodeUtm(utm: Utm): string {
  return encodeURIComponent(JSON.stringify(utm));
}

export function decodeUtm(value: string | undefined): Utm {
  if (!value) return {};
  try {
    const parsed = JSON.parse(decodeURIComponent(value)) as Record<string, unknown>;
    return pickUtm(Object.fromEntries(Object.entries(parsed).map(([k, v]) => [k, typeof v === "string" ? v : undefined])));
  } catch {
    return {};
  }
}
