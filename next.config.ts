import type { NextConfig } from "next";
import { legacyRedirects } from "./lib/redirects";

const nextConfig: NextConfig = {
  // Self-contained server in .next/standalone: the Docker image runs it (see Dockerfile);
  // locally `npm start` runs it via scripts/start.mjs.
  output: "standalone",
  // Don't advertise the framework in response headers.
  poweredByHeader: false,
  // Media (posters, case images) lives in Liara object storage, served through next/image.
  // [VERIFY] the exact host on the bucket's settings page; a custom domain for the bucket needs adding here.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**.liara.space" }],
  },
  // Old pillar-code addresses (/khadamat/pm) → slugs (/khadamat/marketing); lib/redirects.ts.
  async redirects() {
    return legacyRedirects;
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
