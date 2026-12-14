"use client";

// One call for every user action (file 20 §10). Business events that need to be counted reliably are
// written by the API itself (wizard saves, OTP, plan events, bookings); this adds GA4 / Clarity when
// their IDs are configured. Both load lazily and are often filtered in Iran — nothing here may block.

export type AnalyticsEvent =
  | "wizard_started"
  | "screen_completed"
  | "group_chosen"
  | "role_chosen"
  | "track_chosen"
  | "phone_verified"
  | "plan_viewed"
  | "toggle_changed"
  | "exit_clicked"
  | "deposit_paid"
  | "cta_clicked"
  | "service_search"
  | "services_filter";

type Props = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export function track(event: AnalyticsEvent, props: Props = {}) {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", event, props);
    window.clarity?.("event", event);
  } catch {
    // analytics must never break the page
  }
  if (process.env.NODE_ENV === "development") console.debug("[track]", event, props);
}
