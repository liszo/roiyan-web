import "server-only";
import { ApiCallError } from "@/lib/api/client";

// Loads data for one part of a page without blanking the page when the API fails (fix pack A §2.2).
// The failure is logged on the server with a short reference the visitor sees, so a founder can
// find the exact log line in Liara («لاگ‌ها») from a screenshot. Nothing secret is logged.

export type Loaded<T> = { ok: true; data: T } | { ok: false; ref: string };

export function newRef(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export function logApiFailure(where: string, e: unknown, ref = newRef()): string {
  const base = { level: "error", msg: "api_failed", where, ref, at: new Date().toISOString() };
  const detail =
    e instanceof ApiCallError
      ? { endpoint: e.endpoint, status: e.status, reason: e.reason }
      : { error: e instanceof Error ? `${e.name}: ${e.message}` : String(e) };
  console.error(JSON.stringify({ ...base, ...detail }));
  return ref;
}

export async function load<T>(where: string, fn: () => Promise<T>): Promise<Loaded<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    return { ok: false, ref: logApiFailure(where, e) };
  }
}

export const OFFLINE_MESSAGE = "ارتباط با سرور ما برقرار نشد. چند لحظه بعد دوباره تلاش کنید.";

/**
 * For Server Actions: when the API can't be reached at all (timeout, network), return a calm Persian
 * message instead of throwing — a thrown action leaves the visitor with a button that does nothing.
 */
export async function guard<T>(where: string, fn: () => Promise<T>): Promise<T | { ok: false; message: string }> {
  try {
    return await fn();
  } catch (e) {
    const ref = logApiFailure(where, e);
    return { ok: false, message: `${OFFLINE_MESSAGE} (کد پیگیری: ${ref})` };
  }
}
