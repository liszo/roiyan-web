// Contact details, people and badges — the single source for every page (MASTER_BRIEF, build pack §0.2).
// Only the founders fill these in. Empty values render NOTHING (no placeholders visible to visitors).
// Never put passwords or keys here (project rule).

export type Founder = {
  name: string;
  role: string;
  /** One line, real, approved by the person. */
  bio: string;
  /** Object-storage key (lib/media.ts) of an approved photo. */
  photo: string;
};

export const siteConfig = {
  name: "رویان",
  tagline: "تشخیص و رشد کسب‌وکار",
  /** [TODO: founders] Public phone, as dialled: "021…" or "09…". */
  phone: "",
  /** [TODO: founders] SMS number for the «اگر اینترنت قطع بود، پیامک بزنید» fallback. */
  sms: "",
  /** [TODO: founders] */
  email: "",
  /** [TODO: founders] Street address (Persian). */
  address: "",
  /** [TODO: founders] Full URLs or handles. */
  social: { bale: "", telegram: "", instagram: "" },
  /** [TODO: founders] Working hours line; docs/35: Saturday–Wednesday. */
  hours: "شنبه تا چهارشنبه",
  /**
   * [TODO: founders] Real names, roles, one-line bios and photo keys. Until filled, pages show the
   * founders section without names or portraits.
   */
  founders: [] as Founder[],
  /** [TODO: founders] e-Namad badge HTML/link once approved (D-081). Empty = slot renders nothing. */
  enamad: "",
};

/** «۰۲۱…» for display; tel: link uses Latin digits. */
export const hasContact = () => Boolean(siteConfig.phone || siteConfig.email || siteConfig.address);
