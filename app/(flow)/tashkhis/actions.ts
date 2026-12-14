"use server";

import { cookies } from "next/headers";
import { guard } from "@/lib/api/load";
import { apiClient, apiErrorMessage, visitor } from "@/lib/api/client";
import { forApi, type Answers } from "@/lib/wizard/flow";

// Server Actions of the wizard (CLAUDE.md: forms use Server Actions; the browser talks only to roiyan.com).
// The anonymous session id lives in an httpOnly cookie, so a refresh resumes where the visitor was.

const COOKIE = "roiyan_wizard";
const WEEK = 60 * 60 * 24 * 7;

export type ActionResult<T extends object = object> = ({ ok: true } & T) | { ok: false; message: string; retryAfterSeconds?: number };

function fail(error: unknown): {
  ok: false;
  message: string;
  retryAfterSeconds?: number;
} {
  const e = error as { retryAfterSeconds?: number } | undefined;
  return {
    ok: false,
    message: apiErrorMessage(error),
    retryAfterSeconds: e?.retryAfterSeconds,
  };
}

/**
 * Saves every answer so far after a screen (PATCH merges them into the session, and lastScreen measures drop-off).
 * Sending all answers makes the call safe to repeat: a failed save is healed by the next one.
 */
export async function saveAnswers(screen: number, answers: Answers, utm?: Record<string, string>): Promise<ActionResult> {
  return guard("wizard/saveAnswers", async () => {
    const api = apiClient(await visitor());
    const jar = await cookies();
    const body = forApi(answers);
    const id = jar.get(COOKIE)?.value;

    if (id) {
      const res = await api.PATCH("/v1/wizard/sessions/{id}", {
        params: { path: { id } },
        body: { screen, answers: body },
      });
      if (res.response.ok) return { ok: true };
      // A finished or unknown session: start a new one below. Anything else is a real failure.
      if (res.response.status !== 404 && res.response.status !== 409) return fail(res.error);
    }

    const created = await api.POST("/v1/wizard/sessions", {
      body: { answers: body, utm },
    });
    if (!created.data) return fail(created.error);
    jar.set(COOKIE, created.data.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: WEEK,
      path: "/",
    });
    if (screen > 1) {
      await api.PATCH("/v1/wizard/sessions/{id}", {
        params: { path: { id: created.data.id } },
        body: { screen, answers: body },
      });
    }
    return { ok: true };
  });
}

/** Phone gate: send the one-time code (limits and their Persian messages come from the API, D-048). */
export async function requestCode(phone: string): Promise<ActionResult<{ sentTo: string; resendAfterSeconds: number }>> {
  return guard("wizard/requestCode", async () => {
    const api = apiClient(await visitor());
    const { data, error } = await api.POST("/v1/otp/request", {
      body: { phone, purpose: "lead" },
    });
    if (error || !data) return fail(error);
    return {
      ok: true,
      sentTo: data.sentTo,
      resendAfterSeconds: data.resendAfterSeconds,
    };
  });
}

/** Phone gate: verify the code; the API creates the lead and the plan and texts the plan link (T-02). */
export async function completeWizard(input: {
  name: string;
  phone: string;
  code: string;
  company?: string;
  answers: Answers;
}): Promise<ActionResult<{ planCode: string }>> {
  return guard("wizard/completeWizard", async () => {
    // Make sure the last screen reached the API before the engine reads the session.
    const saved = await saveAnswers(8, input.answers);
    if (!saved.ok) return saved;

    const jar = await cookies();
    const id = jar.get(COOKIE)?.value;
    if (!id)
      return {
        ok: false,
        message: "جلسهٔ تشخیص پیدا نشد. صفحه را دوباره باز کنید.",
      };

    const api = apiClient(await visitor());
    const { data, error } = await api.POST("/v1/wizard/sessions/{id}/complete", {
      params: { path: { id } },
      body: {
        name: input.name,
        phone: input.phone,
        code: input.code,
        company: input.company || undefined,
        smsConsent: false,
      },
    });
    if (error || !data) return fail(error);
    jar.delete(COOKIE);
    return { ok: true, planCode: data.planCode };
  });
}
