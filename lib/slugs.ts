import { industries } from "@/lib/copy/industries";
import { pillarCopy } from "@/lib/copy/pillars";

// THE slug scheme for every catalog URL (fix pack A §2.5). Build links only with these helpers.
//   /khadamat/{pillar-slug}               pillar: Persian-friendly slug, same as roiyan-api `pillars.slug`
//   /khadamat/{pillar-slug}/{code}        catalog service: its code in lower case (pm3, ds10)
//   /sanat/{industry-slug}                industry
// Old addresses that used pillar codes (/khadamat/pm, /khadamat/PM) redirect to the slug (lib/redirects.ts).

export const pillarPath = (slug: string) => `/khadamat/${slug}`;
export const servicePath = (pillarSlug: string, code: string) => `/khadamat/${pillarSlug}/${code.toLowerCase()}`;
export const industryPath = (slug: string) => `/sanat/${slug}`;

/** Service path from its pillar CODE (GA…VB) — what the API returns on a service. */
export function servicePathByPillarCode(pillarCode: string, code: string): string {
  const p = pillarCopy.find((x) => x.code === pillarCode);
  return p ? servicePath(p.slug, code) : "/khadamat";
}

/** Every slug under /khadamat must be unique (pillars now; service families later). Throws on a clash. */
export function assertUniqueSlugs(lists: Record<string, string[]>): void {
  const seen = new Map<string, string>();
  for (const [kind, slugs] of Object.entries(lists)) {
    for (const s of slugs) {
      if (seen.has(s)) throw new Error(`Duplicate slug "${s}" in ${kind} and ${seen.get(s)}`);
      seen.set(s, kind);
    }
  }
}

export const allSlugs = {
  pillars: pillarCopy.map((p) => p.slug),
  industries: industries.map((i) => i.slug),
};
