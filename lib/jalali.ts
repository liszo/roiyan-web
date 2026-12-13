import { toFarsiDigits } from "@/lib/farsiNumerals";

const jalaliFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  timeZone: "Asia/Tehran",
});

const jalaliLongFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "Asia/Tehran",
});

function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

/** Jalali date as Persian digits, e.g. «۱۴۰۵/۰۷/۲۳». Accepts an ISO string or Date. */
export function formatJalali(value: string | Date): string {
  const parts = jalaliFormatter.formatToParts(toDate(value));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const pad = (n: string) => n.padStart(2, "0");
  return toFarsiDigits(`${get("year")}/${pad(get("month"))}/${pad(get("day"))}`);
}

/** Long Jalali date, e.g. «۲۳ مهر ۱۴۰۵». */
export function formatJalaliLong(value: string | Date): string {
  return jalaliLongFormatter.format(toDate(value));
}

const monthNameFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "long", timeZone: "Asia/Tehran" });
const monthKeyFormatter = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", { year: "numeric", month: "numeric", timeZone: "Asia/Tehran" });

/** Persian month name in Tehran time, e.g. «آذر». */
export function persianMonthName(value: string | Date = new Date()): string {
  return monthNameFormatter.format(toDate(value));
}

/**
 * Last day of the current Jalali month (Tehran time), as a Date at Tehran noon on that day.
 * Walks forward day by day with the browser/Node calendar, so Esfand in leap years (۳۰ days) is right.
 * Used for «قیمت‌ها تا پایان {ماه} معتبر است» — the only urgency the site may show (file 11 §9).
 */
export function endOfCurrentJalaliMonth(from: string | Date = new Date()): Date {
  const start = toDate(from);
  const key = monthKeyFormatter.format(start);
  let last = start;
  for (let i = 1; i <= 32; i++) {
    const next = new Date(start.getTime() + i * 86_400_000);
    if (monthKeyFormatter.format(next) !== key) break;
    last = next;
  }
  return last;
}
