import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Liara: build a self-contained server in .next/standalone (Liara's documented
  // setting for Next.js). liara.json has "modifyConfig": false, so Liara does not
  // try to edit this file. `npm start` runs it via scripts/start.mjs.
  output: "standalone",
  // Don't advertise the framework in response headers.
  poweredByHeader: false,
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
