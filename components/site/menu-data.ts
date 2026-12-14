import { pillarCopy } from "@/lib/copy/pillars";
import type { SearchEntry } from "@/lib/search";
import { pillarPath, servicePathByPillarCode } from "@/lib/slugs";

// Compact data the navbar needs (sent to the browser): popular services and catalog service names.
// Built on the server from the API; when the API is down the menu still works with the pillars alone.

export type MenuFamily = { slug: string; label: string; outcome: string; pillarCode: string; icon: string; aliases: string[] };
export type MenuService = { code: string; name: string; pillarCode: string };
export type MenuData = { families: MenuFamily[]; services: MenuService[] };

export const familyPath = (slug: string) => `/khadamat/${slug}`;

export function searchEntries(data?: MenuData): SearchEntry[] {
  const pillarName = (code: string) => pillarCopy.find((p) => p.code === code)?.name ?? "";
  return [
    ...(data?.families ?? []).map((f) => ({ kind: "family" as const, href: familyPath(f.slug), title: f.label, hint: f.outcome, aliases: f.aliases })),
    ...pillarCopy.map((p) => ({ kind: "family" as const, href: pillarPath(p.slug), title: p.name, hint: p.problem, aliases: [p.problem] })),
    ...(data?.services ?? []).map((s) => ({ kind: "service" as const, href: servicePathByPillarCode(s.pillarCode, s.code), title: s.name, hint: pillarName(s.pillarCode) })),
  ];
}
