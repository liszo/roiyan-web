// Runs automatically after `npm run build` (npm "postbuild").
// `output: "standalone"` builds a small server in .next/standalone, but it does not
// include `public/` or `.next/static/` (CSS, JS, fonts). Copy them in so
// `npm start` serves the full site — on Liara and on your own PC.
// Plain Node (no `cp`) so it also works in Windows PowerShell.
import { cpSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const standalone = join(root, ".next", "standalone");

if (!existsSync(join(standalone, "server.js"))) {
  console.log("prepare-standalone: no .next/standalone/server.js — nothing to copy.");
  process.exit(0);
}

const copies = [
  [join(root, ".next", "static"), join(standalone, ".next", "static")],
  [join(root, "public"), join(standalone, "public")],
];

for (const [from, to] of copies) {
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true, force: true });
    console.log(`prepare-standalone: copied ${from.slice(root.length + 1)}`);
  }
}
