// `npm start` — runs the production build made by `npm run build`.
// Uses the standalone server (output: "standalone" in next.config.ts).
// Listens on PORT (Liara: 3000, from liara.json) on all network interfaces:
// inside a container HOSTNAME is the container's name, which can make the
// server unreachable, so we always bind to 0.0.0.0.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const server = join(process.cwd(), ".next", "standalone", "server.js");

if (!existsSync(server)) {
  console.error("No production build found. Run `npm run build` first.");
  process.exit(1);
}

process.env.HOSTNAME = "0.0.0.0";
process.env.PORT ??= "3000";

await import(pathToFileURL(server).href);
