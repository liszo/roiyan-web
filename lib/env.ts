import "server-only";

// Checks the environment variables this app needs and reports problems by NAME only — never values
// (fix pack A §2.4). Used at startup (instrumentation.ts) and by GET /api/health.

export type ApiUrlKind = "unset" | "localhost" | "private-network" | "public-https" | "public-http" | "invalid";

export type EnvReport = {
  mock: boolean;
  apiUrlKind: ApiUrlKind;
  /** Variable names that must be set and are empty. */
  missing: string[];
  /** Plain-language problems that will break pages. */
  errors: string[];
  /** Things that work but should be fixed. */
  warnings: string[];
};

export function classifyApiUrl(raw: string | undefined): ApiUrlKind {
  if (!raw) return "unset";
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return "invalid";
  }
  if (["localhost", "127.0.0.1", "0.0.0.0"].includes(u.hostname)) return "localhost";
  if (!u.hostname.includes(".")) return "private-network";
  return u.protocol === "https:" ? "public-https" : "public-http";
}

export function envReport(env: NodeJS.ProcessEnv = process.env): EnvReport {
  const mock = env.USE_MOCK_API === "true";
  const apiUrlKind = classifyApiUrl(env.API_URL);
  const missing: string[] = [];
  const errors: string[] = [];
  const warnings: string[] = [];
  const prod = env.NODE_ENV === "production";

  if (!mock) {
    if (!env.API_URL) missing.push("API_URL");
    if (!env.API_INTERNAL_KEY) missing.push("API_INTERNAL_KEY");
    if (apiUrlKind === "invalid") errors.push("API_URL is not a valid address (it must start with http:// or https://).");
    if (apiUrlKind === "localhost" && prod) warnings.push("API_URL points to localhost: fine on your own computer, wrong on Liara (use the back end's address).");
    if (env.API_URL && /\/v1\/?$/.test(env.API_URL)) errors.push("API_URL must NOT end with /v1 (the app adds it).");
    if (apiUrlKind === "public-http") warnings.push("API_URL uses http:// on a public address; use https://.");
  } else if (prod && env.ALLOW_MOCK_IN_PROD !== "true") {
    errors.push("USE_MOCK_API=true in production shows sample data; set it to false (or ALLOW_MOCK_IN_PROD=true on staging only).");
  } else if (prod) {
    warnings.push("Sample data is ON (USE_MOCK_API + ALLOW_MOCK_IN_PROD). Switch off before launch.");
  }
  if (!env.REVALIDATE_SECRET) warnings.push("REVALIDATE_SECRET is empty: price changes in the API won't refresh the site until the cache expires.");
  if (missing.length) errors.unshift(`Missing environment variables: ${missing.join(", ")}`);
  return { mock, apiUrlKind, missing, errors, warnings };
}
