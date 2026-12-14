import type { MetadataRoute } from "next";
import { industries } from "@/lib/copy/industries";
import { pillarCopy } from "@/lib/copy/pillars";
import { industryPath, pillarPath } from "@/lib/slugs";

// Public pages only (no /panel, /plan, /kit, wireframes). Service pages are added when the build can read
// the catalog (the Docker build has no API access); until then the pillar pages link to every service.
// robots.ts points here after launch.

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://roiyan.com";

const staticRoutes = ["/", "/tashkhis", "/kasb-o-kar", "/sazman", "/freelancer", "/shoroo", "/khadamat", "/natije-mehvar", "/sanat", "/nemoone-kar", "/rezerv", "/darbare", "/tamas", "/qavanin", "/harim", "/bazgasht"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...staticRoutes.map((r) => ({ url: `${SITE_URL}${r}`, changeFrequency: "monthly" as const, priority: r === "/" ? 1 : 0.7 })),
    ...pillarCopy.map((p) => ({ url: `${SITE_URL}${pillarPath(p.slug)}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...industries.map((i) => ({ url: `${SITE_URL}${industryPath(i.slug)}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
