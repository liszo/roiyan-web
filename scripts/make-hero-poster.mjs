// Renders the hero scene's final ("sealed") frame to public/hero-poster.webp — the poster that paints
// before WebGL and stays for the 'static' tier (MASTER_BRIEF §8). Deterministic: same seed, frozen time.
// Usage: start the app (npm run dev), then `node scripts/make-hero-poster.mjs [baseUrl]`.
// Success: "hero-poster.webp: NN KB" (keep it under 120 KB).
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:3000";
const frame = process.argv[3] ?? "1";
const out = frame === "1" ? "../public/hero-poster.webp" : `../hero-frame-${frame}.webp`;
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 2 });
await page.goto(`${base}/kit/hero-poster?p=${frame}`, { waitUntil: "networkidle" });
await page.waitForSelector("#poster[data-ready] canvas", { timeout: 30000 });
const dataUrl = await page.$eval("#poster canvas", (c) => c.toDataURL("image/webp", 0.72));
const buf = Buffer.from(dataUrl.split(",")[1], "base64");
writeFileSync(new URL(out, import.meta.url), buf);
console.log(`${out.split("/").pop()}: ${Math.round(buf.length / 1024)} KB`);
await browser.close();
