"use server";

import { guard } from "@/lib/api/load";
import { apiClient, apiErrorMessage, visitor } from "@/lib/api/client";

// Booking Server Actions (/rezerv). From a plan page the plan's verified phone is enough;
// without a plan the visitor verifies the phone with an SMS code (purpose "booking").

type Fail = { ok: false; message: string };

export async function requestBookingCode(phone: string): Promise<{ ok: true; resendAfterSeconds: number } | Fail> {
  return guard("booking/requestBookingCode", async () => {
    const { data, error } = await apiClient(await visitor()).POST("/v1/otp/request", { body: { phone, purpose: "booking" } });
    if (!data) return { ok: false, message: apiErrorMessage(error) };
    return { ok: true, resendAfterSeconds: data.resendAfterSeconds };
  });
}

export async function createBooking(input: {
  planCode?: string;
  name?: string;
  phone: string;
  code?: string;
  slotStart: string;
}): Promise<{ ok: true; weekdayFa: string; dateFa: string; timeFa: string } | Fail> {
  return guard("booking/createBooking", async () => {
    const { data, error } = await apiClient(await visitor()).POST("/v1/bookings", {
      body: {
        planCode: input.planCode || undefined,
        name: input.name || undefined,
        phone: input.phone,
        code: input.code || undefined,
        slotStart: input.slotStart,
      },
    });
    if (!data) return { ok: false, message: apiErrorMessage(error) };
    return {
      ok: true,
      weekdayFa: data.weekdayFa,
      dateFa: data.dateFa,
      timeFa: data.timeFa,
    };
  });
}
