// npm run check:links -- <baseUrl>
// Crawls the site like a visitor: the menu, footer, sitemap and every in-page link on the same site.
// FAILS (exit code 1) on: HTTP 4xx/5xx, a "not found" or error page, the «… الان باز نشد» API error
// state, an empty <main>, not exactly one <h1>, or a browser console error.
// Example: npm run check:links -- https://roiyanfrontend.liara.run
import { chromium } from "playwright";

const base = (process.argv[2] || process.env.BASE_URL || "http://localhost:3000").replace(/\/+$/, "");
const MAX_PAGES = Number(process.env.MAX_PAGES) || 500;
// Pages that are not for visitors or need a personal code.
const SKIP = [/^\/_next/, /^\/api\//, /^\/kit/, /^\/test/, /-wire$/, /^\/plan\//, /^\/panel(?!\/login)/];
const NOT_FOUND = "این صفحه پیدا نشد";
const PAGE_ERROR = "الان نتوانستیم صفحه را آماده کنیم";

const normalize = (href) => {
  try {
    const u = new URL(href, base);
    if (u.origin !== new URL(base).origin) return null;
    const path = u.pathname.replace(/\/+$/, "") || "/";
    if (SKIP.some((r) => r.test(path))) return null;
    return path + (u.search || "");
  } catch {
    return null;
  }
};

async function sitemapPaths() {
  try {
    const xml = await (await fetch(`${base}/sitemap.xml`)).text();
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => normalize(new URL(m[1]).pathname)).filter(Boolean);
  } catch {
    return [];
  }
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
const queue = ["/", ...(await sitemapPaths())];
const seen = new Set();
const results = [];

async function visit(path) {
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text().slice(0, 160)));
  page.on("pageerror", (e) => consoleErrors.push(String(e).slice(0, 160)));
  const problems = [];
  let status = 0;
  try {
    const res = await page.goto(base + path, { waitUntil: "load", timeout: 30_000 });
    status = res?.status() ?? 0;
    await page.waitForTimeout(400);
    const info = await page.evaluate(() => {
      const main = document.querySelector("main");
      return {
        h1: [...document.querySelectorAll("h1")].map((h) => h.textContent?.trim() ?? ""),
        mainText: (main?.textContent ?? "").replace(/\s+/g, " ").trim().length,
        alert: [...document.querySelectorAll('[role="alert"]')].map((a) => a.textContent?.replace(/\s+/g, " ").trim().slice(0, 80)),
        links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
      };
    });
    if (status >= 400) problems.push(`HTTP ${status}`);
    if (info.h1.some((t) => t.includes(NOT_FOUND))) problems.push("shows the not-found page");
    if (info.h1.some((t) => t.includes(PAGE_ERROR))) problems.push("shows the page error");
    if (info.alert.some((t) => t?.includes("الان باز نشد"))) problems.push(`API error state: ${info.alert[0]}`);
    if (info.mainText < 40) problems.push("empty <main>");
    if (info.h1.length !== 1) problems.push(`${info.h1.length} <h1>`);
    if (consoleErrors.length) problems.push(`console: ${consoleErrors[0]}`);
    for (const href of info.links) {
      const p = normalize(href);
      if (p && !seen.has(p) && !queue.includes(p)) queue.push(p);
    }
  } catch (e) {
    problems.push(String(e).split("\n")[0].slice(0, 160));
  }
  await page.close();
  results.push({ path, status, problems });
  process.stdout.write(problems.length ? "✗" : "·");
}

while (queue.length && seen.size < MAX_PAGES) {
  const batch = [];
  while (queue.length && batch.length < 3) {
    const p = queue.shift();
    if (!seen.has(p)) {
      seen.add(p);
      batch.push(visit(p));
    }
  }
  await Promise.all(batch);
}
await browser.close();

const failed = results.filter((r) => r.problems.length);
console.log(`\n\nChecked ${results.length} pages on ${base}`);
for (const r of failed) console.log(`✗ ${r.path}  —  ${r.problems.join("; ")}`);
console.log(failed.length ? `\n${failed.length} page(s) need fixing.` : "\nAll pages OK.");
process.exit(failed.length ? 1 : 0);
