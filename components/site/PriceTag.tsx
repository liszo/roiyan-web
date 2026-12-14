import { cn } from "@/lib/utils";
import type { OutcomeUnit, Service } from "@/lib/api/types";
import { formatTomanRange } from "@/lib/money";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { validityLine } from "@/lib/copy/site";

// Price tag (kit · DESIGN.md §7): firm price, «از …» or a range, always with what it covers and
// «معتبر تا پایان [ماه]». Amounts come only from the API (CLAUDE.md rule 4).

export const modelLabel: Record<Service["model"], string> = {
  FREE: "رایگان",
  F: "پروژهٔ قیمت‌ثابت",
  M: "پلن ماهانه",
  H: "نتیجه‌محور",
  S: "قیمت بعد از تشخیص",
};

export function servicePriceLines(s: Service): string[] {
  if (s.model === "FREE") return ["رایگان"];
  const lines: string[] = [];
  // The API already resolves firm prices; Money max null = "from min" (S: price set after the diagnostic).
  const one = s.oneTime ? formatTomanRange(s.oneTime.min, s.oneTime.max) : null;
  if (one) lines.push(one);
  const mon = s.monthly ? formatTomanRange(s.monthly.min, s.monthly.max) : null;
  if (mon) lines.push(`${mon} ${s.billingPeriod === "quarter" ? "در هر سه ماه" : "در ماه"}`);
  if (lines.length) return lines;
  // H services are priced per outcome unit (see unitPriceLines / priceSummary), never "after the diagnostic".
  return [s.model === "H" ? "پایهٔ ماهانه + مبلغ هر نتیجه" : "قیمت پس از تشخیص"];
}

type PriceLine = { label?: string; value: string };

/** H services are priced per outcome unit: base per month + fee per verified result (file 11 §3). */
export function unitPriceLines(u: OutcomeUnit): PriceLine[] {
  const fee =
    u.feeKind === "percent"
      ? `${toFarsiDigits(u.feeMin === u.feeMax ? u.feeMin : `${u.feeMin} تا ${u.feeMax}`)}٪ مبلغ سفارش`
      : (formatTomanRange(u.feeMin, u.feeMax) ?? "");
  return [
    { label: "پایهٔ ماهانه", value: formatTomanRange(u.baseMin, u.baseMax) ?? "" },
    { label: `هر ${u.nameFa}`, value: fee },
  ];
}

/**
 * One line for lists: H → «پایه … در ماه + هر نوبت قطعی …» from its outcome unit; others → their price,
 * with the per-unit label («هر مقاله») so a per-unit price never reads as the whole service.
 */
export function priceSummary(s: Service, units: OutcomeUnit[] = []): string {
  const u = s.model === "H" ? units.find((x) => s.outcomeUnits.includes(x.code)) : undefined;
  if (u) {
    const [base, fee] = unitPriceLines(u);
    return `پایه ${base.value} در ماه + ${fee.label} ${fee.value}`;
  }
  return servicePriceLines(s).join(" + ") + (s.unitFa ? ` (${s.unitFa})` : "");
}

export function PriceTag({ service, month, units = [], className }: { service: Service; month: string; units?: OutcomeUnit[]; className?: string }) {
  const own = units.filter((u) => service.outcomeUnits.includes(u.code));
  const lines: PriceLine[] =
    service.model === "H" && own.length ? own.flatMap(unitPriceLines) : servicePriceLines(service).map((value) => ({ value }));
  return (
    <div className={cn("rounded-[14px] border border-border bg-surface p-5", className)}>
      <p className="text-sm font-medium text-muted-foreground">{modelLabel[service.model]}</p>
      {lines.map((l) => (
        <p key={`${l.label}${l.value}`} className="mt-2">
          {l.label && <span className="block text-[13px] font-bold text-muted-foreground">{l.label}</span>}
          <span className={cn("block font-black tabular-nums", lines.length > 2 ? "text-base leading-8" : l.label ? "text-lg leading-8 sm:text-xl" : "text-xl leading-9")}>{l.value}</span>
        </p>
      ))}
      {service.unitFa && <p className="text-[13px] text-muted-foreground">{service.unitFa}</p>}
      {service.minTermMonths ? <p className="text-[13px] text-muted-foreground">حداقل {toFarsiDigits(service.minTermMonths)} ماه</p> : null}
      {service.priceNoteFa && <p className="text-[13px] text-muted-foreground">{service.priceNoteFa}</p>}
      {service.model === "S" && <p className="mt-1 text-[13px] text-muted-foreground">قیمت دقیق بعد از تشخیص تعیین می‌شود.</p>}
      <p className="mt-3 inline-flex rounded-full border border-brand px-3 py-1 text-[13px] font-bold text-brand">{validityLine(month)}</p>
    </div>
  );
}
