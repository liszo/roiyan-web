import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { familyPath } from "@/components/site/menu-data";
import { getFeatured } from "@/lib/api/client";
import { load } from "@/lib/api/load";
import { industries } from "@/lib/copy/industries";
import { pillarCopy } from "@/lib/copy/pillars";
import { industryPath, pillarPath } from "@/lib/slugs";

// Public pages only (no /panel, /plan, /kit, wireframes). Built on request (the Docker build has no API):
// popular services come from the API; if it fails, the sitemap still lists every static page.
// robots.ts points here after launch.

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://roiyan.com";

const staticRoutes = ["/", "/tashkhis", "/kasb-o-kar", "/sazman", "/freelancer", "/shoroo", "/khadamat", "/natije-mehvar", "/sanat", "/nemoone-kar", "/rezerv", "/darbare", "/tamas", "/qavanin", "/harim", "/bazgasht"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const featured = await load("sitemap/featured", () => getFeatured());
  return [
    ...(featured.ok ? featured.data.map((f) => ({ url: `${SITE_URL}${familyPath(f.slug)}`, changeFrequency: "monthly" as const, priority: 0.7 })) : []),
    ...staticRoutes.map((r) => ({ url: `${SITE_URL}${r}`, changeFrequency: "monthly" as const, priority: r === "/" ? 1 : 0.7 })),
    ...pillarCopy.map((p) => ({ url: `${SITE_URL}${pillarPath(p.slug)}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...industries.map((i) => ({ url: `${SITE_URL}${industryPath(i.slug)}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
