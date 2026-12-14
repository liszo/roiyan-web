import "server-only";
import createClient from "openapi-fetch";
import { cacheLife, cacheTag } from "next/cache";
import { headers } from "next/headers";
import type { paths } from "@/lib/api/schema";
import type { ApiError, BookingSlots, Bundle, FeaturedService, FeaturedServiceDetail, OutcomeUnit, Pillar, PlanView, Service, WizardConfig, WizardSession } from "@/lib/api/types";

// The only way this app reaches data (CLAUDE.md rule 1). Server-side only: the internal key
// never reaches the browser (rule 2–3). Paths and types come from roiyan-api's OpenAPI.

const isMockApi = () => process.env.USE_MOCK_API === "true";

/** How long one API call may take before the page shows the error state instead of waiting. */
const TIMEOUT_MS = Number(process.env.API_TIMEOUT_MS) || 10_000;

/**
 * A failed API call: which endpoint, the HTTP status (0 = no answer: unreachable or timeout) and why.
 * Never contains headers or keys, so it is safe to log.
 */
export class ApiCallError extends Error {
  constructor(
    readonly endpoint: string,
    readonly status: number,
    readonly reason: "timeout" | "unreachable" | "bad-response" | "not-configured",
    options?: { cause?: unknown },
  ) {
    super(`API ${reason}: ${endpoint}${status ? ` → HTTP ${status}` : ""}`, options);
    this.name = "ApiCallError";
    // Logged where it happens: errors thrown inside "use cache" functions reach the page without details.
    console.error(JSON.stringify({ level: "error", msg: "api_call_failed", endpoint, status, reason, at: new Date().toISOString() }));
  }
}

function fail(response: Response | undefined): never {
  const path = response ? new URL(response.url).pathname : "(unknown)";
  throw new ApiCallError(path, response?.status ?? 0, "bad-response");
}

/** fetch with a time limit; turns network failures into ApiCallError (endpoint + reason, no secrets). */
async function fetchWithTimeout(request: Request): Promise<Response> {
  const endpoint = `${request.method} ${new URL(request.url).pathname}`;
  try {
    return await fetch(request, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (e) {
    const timedOut = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
    throw new ApiCallError(endpoint, 0, timedOut ? "timeout" : "unreachable", { cause: e });
  }
}

/**
 * Typed client for roiyan-api. Pass `visitor` from Server Actions so the API counts OTP limits
 * per visitor, not per Next.js server (D-048): `const api = apiClient(await visitor())`.
 */
export function apiClient(visitor?: { ip?: string; userAgent?: string }) {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) {
    throw new ApiCallError("(API_URL)", 0, "not-configured");
  }
  const h: Record<string, string> = {};
  if (process.env.API_INTERNAL_KEY) h["x-internal-key"] = process.env.API_INTERNAL_KEY;
  if (visitor?.ip) h["x-client-ip"] = visitor.ip;
  if (visitor?.userAgent) h["x-client-user-agent"] = visitor.userAgent.slice(0, 300);
  return createClient<paths>({ baseUrl: baseUrl.replace(/\/+$/, ""), headers: h, fetch: fetchWithTimeout });
}

/** The visitor's IP and browser, read from the incoming request (Liara puts the IP in x-forwarded-for). */
export async function visitor() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return { ip: forwarded || h.get("x-real-ip") || undefined, userAgent: h.get("user-agent") ?? undefined };
}

/** Turns an API error body into a Persian message for the UI. */
export function apiErrorMessage(error: unknown): string {
  const e = error as Partial<ApiError> | undefined;
  return e?.message ?? "مشکلی پیش آمد. دوباره تلاش کنید.";
}

// ─── Catalog: cached; roiyan-api calls /api/revalidate (tag "catalog") when prices change ───

export async function getPillars(): Promise<Pillar[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  if (isMockApi()) return (await import("@/lib/api/mock")).mockPillars;
  const { data, error, response } = await apiClient().GET("/v1/catalog/pillars");
  if (error || !data) fail(response);
  return data;
}

export async function getServices(group?: "G1" | "G2" | "G3" | "G4"): Promise<Service[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  if (isMockApi()) return (await import("@/lib/api/mock")).mockServices;
  const { data, error, response } = await apiClient().GET("/v1/catalog/services", { params: { query: { group } } });
  if (error || !data) fail(response);
  return data;
}

/** One service by code (GA1…VB9); null when the code doesn't exist. */
export async function getService(code: string): Promise<Service | null> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  if (isMockApi()) return (await import("@/lib/api/mock")).mockServices.find((s) => s.code === code) ?? null;
  const { data, response } = await apiClient().GET("/v1/catalog/services/{code}", { params: { path: { code } } });
  if (response.status === 404 || response.status === 400) return null;
  if (!data) fail(response);
  return data;
}

/** Outcome units (U1–U8) with base and per-result ranges; disabled units (U7) are not returned by the API. */
export async function getUnits(): Promise<OutcomeUnit[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const { data, error, response } = await apiClient().GET("/v1/catalog/units");
  if (error || !data) fail(response);
  return data;
}

/** Popular services (families of catalog services); `group` counts only members that group may buy. */
export async function getFeatured(group?: "G1" | "G2" | "G3" | "G4"): Promise<FeaturedService[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const { data, error, response } = await apiClient().GET("/v1/catalog/featured", { params: { query: { group } } });
  if (error || !data) fail(response);
  return data;
}

/** One popular service with its member services; null when the slug doesn't exist. */
export async function getFeaturedOne(slug: string, group?: "G1" | "G2" | "G3" | "G4"): Promise<FeaturedServiceDetail | null> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const { data, response } = await apiClient().GET("/v1/catalog/featured/{slug}", { params: { path: { slug }, query: { group } } });
  if (response.status === 404 || response.status === 400) return null;
  if (!data) fail(response);
  return data;
}

export async function getBundles(): Promise<Bundle[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const { data, error, response } = await apiClient().GET("/v1/catalog/bundles");
  if (error || !data) fail(response);
  return data;
}

// ─── Plan page: never cached (each plan is personal and changes with new versions) ───

export async function getPlan(code: string): Promise<PlanView | null> {
  const { data, response } = await apiClient().GET("/v1/plans/{code}", { params: { path: { code } } });
  if (response.status === 404 || response.status === 400) return null;
  if (!data) fail(response);
  return data;
}

// ─── Wizard ───

/** Role defaults, budget bands and the OTP timer (settings in the API). Cached like the catalog. */
export async function getWizardConfig(): Promise<WizardConfig> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const { data, error, response } = await apiClient().GET("/v1/wizard/config");
  if (error || !data) fail(response);
  return data;
}

/** An unfinished wizard session (to resume after a refresh). null when unknown or already completed. */
export async function getWizardSession(id: string): Promise<WizardSession | null> {
  const { data } = await apiClient().GET("/v1/wizard/sessions/{id}", { params: { path: { id } } });
  if (!data || data.completed) return null;
  return data;
}

// ─── Booking: never cached (slots change every minute) ───

export async function getBookingSlots(): Promise<BookingSlots> {
  const { data, error, response } = await apiClient().GET("/v1/bookings/slots");
  if (error || !data) fail(response);
  return data;
}
