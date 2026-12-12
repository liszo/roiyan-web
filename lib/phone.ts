// Iranian mobile numbers typed by visitors: Persian/Arabic digits, spaces, +98 or 0098 prefixes.
// The API normalises again; this only gives the visitor an instant, Persian error message.

/** Persian (۰–۹) and Arabic (٠–٩) digits → Latin. */
export function toLatinDigits(value: string): string {
  return value.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

/** «۰۹۱۲ ۳۴۵ ۶۷۸۹» / «+98 912…» → «09123456789», or null when it isn't a mobile number. */
export function normalizeMobile(value: string): string | null {
  let d = toLatinDigits(value).replace(/\D/g, "");
  if (d.startsWith("0098")) d = "0" + d.slice(4);
  else if (d.startsWith("98") && d.length === 12) d = "0" + d.slice(2);
  else if (d.startsWith("9") && d.length === 10) d = "0" + d;
  return /^09\d{9}$/.test(d) ? d : null;
}

/** Digits only, Latin, at most `max` (OTP inputs). */
export function digitsOnly(value: string, max: number): string {
  return toLatinDigits(value).replace(/\D/g, "").slice(0, max);
}
