import { toFarsiDigits } from "@/lib/farsiNumerals";

/** Groups digits in threes with the Persian thousands separator «٬». */
function groupThousands(amount: number): string {
  return String(Math.round(Math.abs(amount))).replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
}

/** Toman amount as Persian digits with «٬» separators, e.g. «۱۲٬۵۰۰٬۰۰۰». No unit. */
export function formatToman(amount: number): string {
  const sign = amount < 0 ? "−" : "";
  return toFarsiDigits(sign + groupThousands(amount));
}

/** Toman amount with the unit, e.g. «۱۲٬۵۰۰٬۰۰۰ تومان». */
export function formatTomanWithUnit(amount: number): string {
  return `${formatToman(amount)} تومان`;
}

/** Millions with one decimal and «٫», e.g. 40_500_000 → «۴۰٫۵». */
export function formatMillions(amount: number): string {
  const r = Math.round(amount / 100_000) / 10;
  return toFarsiDigits(String(r).replace(".", "٫"));
}

/** Short form for tight spaces (DESIGN.md §4): «۱۵ میلیون تومان». Amounts under a million stay exact. */
export function formatTomanShort(amount: number): string {
  return Math.abs(amount) < 1_000_000 ? formatTomanWithUnit(amount) : `${formatMillions(amount)} میلیون تومان`;
}

/** «از …» / range / single price, in full digits: «۲۰٬۰۰۰٬۰۰۰ تا ۲۴٬۰۰۰٬۰۰۰ تومان». null when nothing is known. */
export function formatTomanRange(min: number | null, max: number | null): string | null {
  if (min === null && max === null) return null;
  if (min !== null && max === null) return `از ${formatToman(min)} تومان`;
  if (min === null) return `تا ${formatToman(max as number)} تومان`;
  if (min === max) return formatTomanWithUnit(min);
  return `${formatToman(min)} تا ${formatToman(max as number)} تومان`;
}
