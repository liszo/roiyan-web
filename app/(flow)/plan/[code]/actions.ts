"use server";

import { guard } from "@/lib/api/load";
import { apiClient, apiErrorMessage, visitor } from "@/lib/api/client";
import type { PlanItem, Totals } from "@/lib/api/types";

// Plan-page Server Actions: totals after a toggle (the API recomputes; locked lines stay on) and page events.

export async function quotePlan(code: string, disabled: string[]): Promise<{ ok: true; items: PlanItem[]; totals: Totals } | { ok: false; message: string }> {
  return guard("plan/quotePlan", async () => {
    const { data, error } = await apiClient(await visitor()).POST("/v1/plans/{code}/quote", {
      params: { path: { code } },
      body: { disabled },
    });
    if (!data) return { ok: false, message: apiErrorMessage(error) };
    return { ok: true, items: data.items, totals: data.totals };
  });
}

type PlanEventType = "plan_viewed" | "plan_pdf" | "exit_clicked" | "plan_toggled";

/** Logs a plan-page action (file 20 §10); a failure is ignored — it must never block the visitor. */
export async function logPlanEvent(code: string, type: PlanEventType, detail?: Record<string, string | number | boolean>) {
  try {
    await apiClient(await visitor()).POST("/v1/plans/{code}/events", {
      params: { path: { code } },
      body: { type, detail },
    });
  } catch {
    // ignore
  }
}
