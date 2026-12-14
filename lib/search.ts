// Persian-friendly search for the services menu and archive (fix pack C §3).
// Matches regardless of ي/ی, ك/ک, ة/ه, ZWNJ (نیم‌فاصله) or spaces, Persian/Arabic/Latin digits and case,
// and also searches each entry's aliases («وبسایت» finds «طراحی سایت شرکتی»).

const DIGITS: Record<string, string> = Object.fromEntries(
  [..."۰۱۲۳۴۵۶۷۸۹"].map((d, i) => [d, String(i)]).concat([..."٠١٢٣٤٥٦٧٨٩"].map((d, i) => [d, String(i)])),
);

/** Lower-cased, unified letters, no ZWNJ/diacritics, single spaces. */
export function normalizeFa(text: string): string {
  return text
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[أإآ]/g, "ا")
    .replace(/ۀ/g, "ه")
    .replace(/[ً-ٰٟ]/g, "") // Arabic diacritics
    .replace(/[‌‍‎‏]/g, "") // ZWNJ, ZWJ, direction marks
    .replace(/[۰-۹٠-٩]/g, (d) => DIGITS[d])
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const squash = (s: string) => s.replace(/ /g, "");

export type SearchEntry = {
  kind: "family" | "service";
  /** Where Enter or a click goes. */
  href: string;
  title: string;
  /** Second line: outcome (family) or pillar name (service). */
  hint: string;
  aliases?: string[];
};

type Indexed = SearchEntry & { _title: string; _all: string[] };

export function buildIndex(entries: SearchEntry[]): Indexed[] {
  return entries.map((e) => {
    const title = normalizeFa(e.title);
    return { ...e, _title: title, _all: [title, ...(e.aliases ?? []).map(normalizeFa), normalizeFa(e.hint)].filter(Boolean) };
  });
}

/**
 * Ranks: title starts with the query → title contains it → an alias contains it → the hint contains it;
 * families before single services at the same rank. Every word of the query must match somewhere.
 */
export function search(index: Indexed[], query: string, limit = 8): SearchEntry[] {
  const q = normalizeFa(query);
  if (!q) return [];
  const words = q.split(" ");
  const scored: { e: Indexed; score: number }[] = [];
  for (const e of index) {
    const hay = e._all.map(squash);
    if (!words.every((w) => hay.some((h) => h.includes(squash(w))))) continue;
    const t = squash(e._title);
    const qq = squash(q);
    let score = t.startsWith(qq) ? 0 : t.includes(qq) ? 1 : hay.slice(1, -1).some((a) => a.includes(qq)) ? 2 : 3;
    if (e.kind === "service") score += 0.5;
    scored.push({ e, score });
  }
  return scored
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(({ e }) => ({ kind: e.kind, href: e.href, title: e.title, hint: e.hint, aliases: e.aliases }));
}
