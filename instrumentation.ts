// Runs once when the server starts (Next.js instrumentation). Prints a clear message in the Liara
// logs («لاگ‌ها») if environment variables are missing or wrong — names only, never values.
// It does not stop the server: the home page and other static pages work without the API.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { envReport } = await import("@/lib/env");
  const r = envReport();
  for (const e of r.errors) console.error(`[roiyan-web] CONFIG ERROR: ${e}`);
  for (const w of r.warnings) console.warn(`[roiyan-web] config warning: ${w}`);
  console.log(`[roiyan-web] started · api=${r.mock ? "sample data" : r.apiUrlKind} · check /api/health`);
}
