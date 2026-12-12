import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { SampleTag } from "@/components/site/Section";
import "./score.css";

// Score card (kit #13 · DESIGN.md §7, §12 rule 6): one big number, six pillar bars, the weakest flagged.
// Used with real data on the plan page and with a «نمونه» business on the home page.

export type ScorePillar = { code: string; name: string; score: number };

export function ScoreCard({
  label,
  value,
  scale,
  levelName,
  pillars,
  weakestCode,
  sample,
  footer,
  className,
}: {
  /** «امتیاز سلامت کسب‌وکار» · «سطح بلوغ سازمان» · «امتیاز آمادگی» */
  label: string;
  /** The big number: a score out of 100, or a maturity level 1–5. */
  value: number;
  /** «از ۱۰۰» or «از ۵» */
  scale: string;
  levelName?: string | null;
  pillars: ScorePillar[];
  weakestCode: string;
  /** Illustrative card: shows the «نمونه» tag and the imaginary business. */
  sample?: { tag: string; business: string };
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <figure className={cn("rounded-[12px] border border-border bg-surface p-5 md:p-6", className)} aria-label={sample ? `نمونهٔ کارت امتیاز برای ${sample.business}` : label}>
      {sample && (
        <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
          <SampleTag>{sample.tag}</SampleTag>
          <span className="text-sm text-muted-foreground">{sample.business}</span>
        </div>
      )}
      <div className={cn("flex flex-wrap items-end gap-x-3 gap-y-1", sample && "pt-5")}>
        <span className="sr-only">
          {label}: {toFarsiDigits(value)} {scale}
          {levelName ? ` — ${levelName}` : ""}
        </span>
        <span aria-hidden className="sc-num text-[64px] font-black leading-none tabular-nums text-brand md:text-[80px]" style={{ ["--score" as string]: Math.round(value) }} />
        {/* No «·» next to Persian digits: in Vazirmatn it reads like «۰» (content/plan.md §9). */}
        <span aria-hidden className="flex flex-col pb-1.5 text-base leading-7 text-muted-foreground">
          <span>
            {scale}
            {levelName && <span className="font-bold text-ink"> — {levelName}</span>}
          </span>
          <span className="text-sm">{label}</span>
        </span>
      </div>
      <ul className="mt-6 flex flex-col gap-2" aria-label="امتیاز هر بخش">
        {pillars.map((p, i) => {
          const leak = p.code === weakestCode;
          return (
            <li key={p.code} className={cn("grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 px-1 py-1", leak && "sc-leak-row")}>
              <span className={cn("text-sm leading-6", leak ? "font-bold text-ink" : "text-ink/80")}>
                {p.name}
                {leak && <span className="sc-flag ms-2 inline-block rounded-full bg-[#fdf4e8] px-2 py-0.5 align-middle text-xs font-bold text-warning">ضعیف‌ترین بخش</span>}
              </span>
              <span className={cn("text-sm tabular-nums", leak ? "font-bold text-warning" : "text-muted-foreground")}>
                <span className="sr-only">{p.name}: </span>
                {toFarsiDigits(p.score)}
                <span className="sr-only"> از ۱۰۰</span>
              </span>
              <span aria-hidden className="col-span-2 h-2 overflow-hidden rounded-full bg-[#eef2f1]">
                <span className={cn("sc-bar block h-full rounded-full", leak ? "bg-action-dark" : "bg-brand")} style={{ width: `${Math.max(2, Math.min(100, p.score))}%`, ["--i" as string]: i }} />
              </span>
            </li>
          );
        })}
      </ul>
      {footer && <div className="sc-flag mt-5 border-t border-border pt-4 text-sm leading-7 text-ink">{footer}</div>}
    </figure>
  );
}
