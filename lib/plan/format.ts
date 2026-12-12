// Plan-page wording for prices and scores (content/plan.md §2, §5, §8). Amounts come only from the API.
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { formatToman } from "@/lib/money";
import type { Money, PlanItem, Score } from "@/lib/api/types";

/** «۴۰٬۰۰۰٬۰۰۰ تومان» · «۲۰٬۰۰۰٬۰۰۰ تا ۲۴٬۰۰۰٬۰۰۰ تومان» · «از … تومان». null when there is no price yet. */
export function moneyText(m: Pick<Money, "min" | "max">, suffix = ""): string | null {
  const unit = `تومان${suffix ? ` ${suffix}` : ""}`;
  if (m.min === null && m.max === null) return null;
  if (m.min !== null && (m.max === null || m.max === undefined)) return `از ${formatToman(m.min)} ${unit}`;
  if (m.min === null) return `تا ${formatToman(m.max as number)} ${unit}`;
  if (m.min === m.max) return `${formatToman(m.min)} ${unit}`;
  return `${formatToman(m.min)} تا ${formatToman(m.max as number)} ${unit}`;
}

export function totalText(m: Money): string {
  return moneyText(m) ?? "پس از تشخیص";
}

/** Millions with one decimal, Persian digits and «٫»: 40_500_000 → «۴۰٫۵». */
function millions(v: number): string {
  const r = Math.round(v / 100_000) / 10;
  return toFarsiDigits(String(r).replace(".", "٫"));
}

/** Short total for the mobile sticky bar (DESIGN.md §4 allows «۱۵ میلیون تومان»): «۵۴ تا ۱۱۳ میلیون». */
export function totalShort(m: Money): string {
  if (m.min === null && m.max === null) return "پس از تشخیص";
  const small = (m.max ?? m.min ?? 0) < 1_000_000;
  if (small) return moneyText(m) ?? "";
  if (m.min !== null && (m.max === null || m.max === undefined)) return `از ${millions(m.min)} میلیون`;
  if (m.min === null || m.min === m.max) return `${millions((m.max ?? m.min) as number)} میلیون`;
  return `${millions(m.min)} تا ${millions(m.max as number)} میلیون`;
}

export type PriceLines = { main: string; sub?: string[] };

const AFTER_DIAGNOSIS = "قیمت دقیق بعد از تشخیص تعیین می‌شود.";

/** Price lines for one plan row, by block and model (content/plan.md §5 table). */
export function priceLines(item: PlanItem): PriceLines {
  const sub: string[] = [];
  if (item.model === "FREE") return { main: "رایگان" };

  if (item.block === "results" && item.results) {
    const r = item.results;
    const base = moneyText({ min: r.baseMin, max: r.baseMax }) ?? "";
    const fee =
      r.feeKind === "percent"
        ? `هر ${r.unitNameFa}: ${toFarsiDigits(r.feeMin === r.feeMax ? r.feeMin : `${r.feeMin} تا ${r.feeMax}`)}٪ مبلغ سفارش`
        : `هر ${r.unitNameFa}: ${moneyText({ min: r.feeMin, max: r.feeMax })}`;
    if (item.minTermMonths) sub.push(`حداقل ${toFarsiDigits(item.minTermMonths)} ماه`);
    return { main: `پایهٔ ماهانه: ${base}`, sub: [fee, ...sub] };
  }

  if (item.block === "monthly") {
    const per = item.period === "quarter" ? "در هر سه ماه" : "در ماه";
    const text = moneyText(item.price, per) ?? "پس از تشخیص";
    if (item.minTermMonths) sub.push(`حداقل ${toFarsiDigits(item.minTermMonths)} ماه`);
    if (item.model === "S") sub.push(AFTER_DIAGNOSIS);
    return { main: text, sub };
  }

  const text = moneyText(item.price) ?? "پس از تشخیص";
  // Ranges on F lines are explained once above the blocks; S lines say it on the line (content/plan.md §5).
  if (item.model === "S") sub.push(AFTER_DIAGNOSIS);
  if (item.unitFa) sub.unshift(item.unitFa);
  return { main: text, sub };
}

/** The «مثال» month for a pay-for-results line (content/plan.md §6) — only when the unit has an example volume. */
export function exampleMonth(item: PlanItem): string | null {
  const r = item.results;
  if (!r || r.exampleVolume === null || r.feeKind !== "fixed") return null;
  const base = r.baseMin;
  const results = r.feeMin * r.exampleVolume;
  const cap = base * r.capMultiplier;
  const counted = Math.min(results, cap);
  return `اگر در یک ماه ${toFarsiDigits(r.exampleVolume)} ${r.unitNameFa} ثبت شود: ${formatToman(base)} پایه + ${formatToman(counted)} برای نتیجه‌ها = ${formatToman(base + counted)} تومان.`;
}

export const blockOrder = ["one_time", "monthly", "results"] as const;

export const blockCopy: Record<(typeof blockOrder)[number], { title: string; lead: string }> = {
  one_time: { title: "کار یک‌باره", lead: "کار پس از پیش‌پرداخت شروع می‌شود." },
  monthly: { title: "پلن ماهانه", lead: "اول هر ماه پرداخت می‌شود. اگر موردی حداقل مدت دارد، کنارش نوشته شده است." },
  results: { title: "پرداخت برای نتیجه", lead: "یک هزینهٔ پایهٔ ماهانه، به‌علاوهٔ مبلغ جدا برای هر نتیجهٔ تأییدشده." },
};

export function scoreLabels(score: Score) {
  if (score.kind === "maturity") {
    return { label: "سطح بلوغ سازمان", value: score.level ?? Math.max(1, Math.ceil(score.value / 20)), scale: "از ۵", levelName: score.levelNameFa };
  }
  if (score.kind === "readiness") return { label: "امتیاز آمادگی", value: score.value, scale: "از ۱۰۰", levelName: null };
  return { label: "امتیاز سلامت کسب‌وکار", value: score.value, scale: "از ۱۰۰", levelName: null };
}

/** «امتیاز سلامت کسب‌وکارتان ۶۲ از ۱۰۰ است.» (content/plan.md §2) */
export function scoreSentence(score: Score, biz: string): string {
  const s = scoreLabels(score);
  if (score.kind === "maturity") return `سطح بلوغ ${biz} ${toFarsiDigits(s.value)} از ۵ است${s.levelName ? ` (${s.levelName})` : ""}.`;
  if (score.kind === "readiness") return `امتیاز آمادگی ${biz} ${toFarsiDigits(s.value)} از ۱۰۰ است.`;
  return `امتیاز سلامت ${biz} ${toFarsiDigits(s.value)} از ۱۰۰ است.`;
}
