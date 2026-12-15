import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { connection } from "next/server";
import { envReport } from "@/lib/env";

// GET /api/health — is the site set up and can it reach roiyan-api? (fix pack A §2.4)
// Open it in a browser after a deploy. It never shows secrets or variable values, only names and states.
//   ?live=1 → quick "the server runs" answer (Docker HEALTHCHECK); doesn't call the API.

type Probe = { status: number | null; ms: number | null; error?: string; json?: unknown };

async function probe(url: string, headers: Record<string, string> = {}): Promise<Probe> {
  const t = Date.now();
  try {
    const r = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(5000) });
    const json = r.headers.get("content-type")?.includes("json") ? await r.json().catch(() => undefined) : undefined;
    return { status: r.status, ms: Date.now() - t, json };
  } catch (e) {
    const name = e instanceof Error ? e.name : "Error";
    return { status: null, ms: Date.now() - t, error: name === "TimeoutError" || name === "AbortError" ? "timeout (5 s)" : `unreachable (${(e as Error)?.cause ? String(((e as Error).cause as Error)?.message ?? "") : name})` };
  }
}

async function buildId() {
  try {
    return (await readFile(join(process.cwd(), ".next", "BUILD_ID"), "utf8")).trim();
  } catch {
    return "unknown";
  }
}

export async function GET(request: Request) {
  await connection();
  const noStore = { "cache-control": "no-store" };
  if (new URL(request.url).searchParams.has("live")) return Response.json({ ok: true }, { headers: noStore });

  const env = envReport();
  const base = (process.env.API_URL ?? "").replace(/\/+$/, "");
  const api: Record<string, unknown> = { configured: Boolean(base) && !env.mock };
  let catalogServices: number | null = null;
  let ok = env.errors.length === 0;

  if (env.mock) {
    api.note = "sample data (USE_MOCK_API=true): the API is not called";
  } else if (base) {
    const health = await probe(`${base}/v1/health`);
    const j = (health.json ?? {}) as { status?: string; db?: string; storage?: string };
    api.reachable = health.status !== null;
    api.latencyMs = health.ms;
    api.healthStatus = health.status;
    api.db = j.db ?? null;
    api.storage = j.storage ?? null;
    if (health.error) api.error = health.error;

    const catalog = await probe(`${base}/v1/catalog/services`);
    catalogServices = Array.isArray(catalog.json) ? catalog.json.length : null;

    // A route that needs the shared key: 200 = API_INTERNAL_KEY matches the back end's, 401/403 = it doesn't.
    const key = process.env.API_INTERNAL_KEY;
    const keyed = key ? await probe(`${base}/v1/wizard/config`, { "x-internal-key": key }) : null;
    api.internalKey = !key ? "missing" : keyed?.status === 200 ? "ok" : keyed?.status === 401 || keyed?.status === 403 ? "rejected (values differ)" : `unknown (HTTP ${keyed?.status ?? "no answer"})`;

    ok = ok && health.status === 200 && j.db === "ok" && (catalogServices ?? 0) > 0 && api.internalKey === "ok";
  }

  const hints: string[] = [];
  if (!env.mock && base) {
    if (api.reachable === false) hints.push("The back end did not answer: check API_URL and that roiyanbackend is running (its «لاگ‌ها»).");
    if (typeof api.healthStatus === "number" && api.healthStatus >= 500)
      hints.push(
        `The back end's address answers but the app behind it is not running (HTTP ${api.healthStatus}): open roiyanbackend → «لاگ‌ها». A missing or wrong DATABASE_URL is the usual cause.`,
      );
    if (api.db === "error") hints.push("The back end cannot reach its database: check DATABASE_URL on roiyanbackend.");
    if (catalogServices === 0) hints.push("The catalog is empty: run the seed once on roiyanbackend (Console → node dist/db/seed/index.js).");
    if (String(api.internalKey).startsWith("rejected")) hints.push("API_INTERNAL_KEY differs between roiyanfrontend and roiyanbackend: copy the same value to both.");
  }

  return Response.json(
    {
      ok,
      mock: env.mock,
      version: await buildId(),
      env: { apiUrlKind: env.apiUrlKind, missing: env.missing, errors: env.errors, warnings: env.warnings },
      api,
      catalog: { services: catalogServices },
      hints,
    },
    { headers: noStore },
  );
}
