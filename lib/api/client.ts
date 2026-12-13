import "server-only";
import createClient from "openapi-fetch";
import { cacheLife, cacheTag } from "next/cache";
import { headers } from "next/headers";
import type { paths } from "@/lib/api/schema";
import type { ApiError, BookingSlots, Bundle, OutcomeUnit, Pillar, PlanView, Service, WizardConfig, WizardSession } from "@/lib/api/types";

// The only way this app reaches data (CLAUDE.md rule 1). Server-side only: the internal key
// never reaches the browser (rule 2–3). Paths and types come from roiyan-api's OpenAPI.

const isMockApi = () => process.env.USE_MOCK_API === "true";

/**
 * Typed client for roiyan-api. Pass `visitor` from Server Actions so the API counts OTP limits
 * per visitor, not per Next.js server (D-048): `const api = apiClient(await visitor())`.
 */
export function apiClient(visitor?: { ip?: string; userAgent?: string }) {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) {
    throw new Error("API_URL is not set (or set USE_MOCK_API=true for sample data).");
  }
  const h: Record<string, string> = {};
  if (process.env.API_INTERNAL_KEY) h["x-internal-key"] = process.env.API_INTERNAL_KEY;
  if (visitor?.ip) h["x-client-ip"] = visitor.ip;
  if (visitor?.userAgent) h["x-client-user-agent"] = visitor.userAgent.slice(0, 300);
  return createClient<paths>({ baseUrl, headers: h });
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
  const { data, error } = await apiClient().GET("/v1/catalog/pillars");
  if (error || !data) throw new Error("Could not load pillars from the API.");
  return data;
}

export async function getServices(group?: "G1" | "G2" | "G3" | "G4"): Promise<Service[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  if (isMockApi()) return (await import("@/lib/api/mock")).mockServices;
  const { data, error } = await apiClient().GET("/v1/catalog/services", { params: { query: { group } } });
  if (error || !data) throw new Error("Could not load services from the API.");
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
  if (!data) throw new Error("Could not load the service from the API.");
  return data;
}

/** Outcome units (U1–U8) with base and per-result ranges; disabled units (U7) are not returned by the API. */
export async function getUnits(): Promise<OutcomeUnit[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const { data, error } = await apiClient().GET("/v1/catalog/units");
  if (error || !data) throw new Error("Could not load outcome units from the API.");
  return data;
}

export async function getBundles(): Promise<Bundle[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const { data, error } = await apiClient().GET("/v1/catalog/bundles");
  if (error || !data) throw new Error("Could not load bundles from the API.");
  return data;
}

// ─── Plan page: never cached (each plan is personal and changes with new versions) ───

export async function getPlan(code: string): Promise<PlanView | null> {
  const { data, response } = await apiClient().GET("/v1/plans/{code}", { params: { path: { code } } });
  if (response.status === 404 || response.status === 400) return null;
  if (!data) throw new Error("Could not load the plan from the API.");
  return data;
}

// ─── Wizard ───

/** Role defaults, budget bands and the OTP timer (settings in the API). Cached like the catalog. */
export async function getWizardConfig(): Promise<WizardConfig> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const { data, error } = await apiClient().GET("/v1/wizard/config");
  if (error || !data) throw new Error("Could not load the wizard settings from the API.");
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
  const { data, error } = await apiClient().GET("/v1/bookings/slots");
  if (error || !data) throw new Error("Could not load booking slots from the API.");
  return data;
}
