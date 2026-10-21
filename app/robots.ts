import type { MetadataRoute } from "next";

// Pre-launch: tell search engines to stay away (temporary liara.run address,
// wireframes, kit pages). Launch day (42_PROJECTS.md, Phase 3): replace the
// rules with { userAgent: "*", allow: "/", disallow: ["/panel"] } and add the sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/" },
  };
}
