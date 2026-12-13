import type { MetadataRoute } from "next";

// Pre-launch: tell search engines to stay away (temporary liara.run address, kit pages).
// Launch day (42_PROJECTS.md, Phase 3): set LAUNCHED=true below and remove `robots` from app/layout.tsx.
const LAUNCHED = false;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://roiyan.com";

export default function robots(): MetadataRoute.Robots {
  if (!LAUNCHED) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/panel", "/plan", "/kit", "/home-wire", "/wizard-wire", "/plan-wire", "/test", "/api"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
