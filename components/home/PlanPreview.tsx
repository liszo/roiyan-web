"use client";

import * as React from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/plan/Switch";
import { cn } from "@/lib/utils";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import type { samplePlan as SamplePlan } from "@/lib/copy/home";
import "./home.css";

// The "product shot" (build pack prompt 4.5): a working miniature of the plan page with the dental-clinic
// example from 11_PRICING_AND_OUTCOME_MODEL.md §6, labelled «نمونه». Totals follow the file's rules:
//   برای شروع = half of one-time work (deposit) + first month of monthly plans and base fees
//   ماه معمول بعد = monthly + base + example results
// These are example numbers from the pricing document, not today's prices; real plans come from the API.

type Plan = typeof SamplePlan;

const m = (v: number) => toFarsiDigits(String(Math.round(v * 10) / 10).replace(".", "٫"));

export function PlanPreview({ plan }: { plan: Plan }) {
  const [on, setOn] = React.useState<Record<string, boolean>>(() => Object.fromEntries(plan.items.map((i) => [i.id, true])));
  const [tick, setTick] = React.useState(0);

  const isOn = (id: string) => {
    const it = plan.items.find((i) => i.id === id);
    if (!it) return false;
    if ("requires" in it && it.requires && !isOn(it.requires)) return false;
    return on[it.id];
  };
  const lockedBy = (id: string) => plan.items.find((i) => "needs" in i && i.needs && i.id === id && isOn(i.needs!));

  const oneTime = plan.items.filter((i) => i.block === "one_time" && isOn(i.id)).reduce((s, i) => s + ("price" in i ? (i.price ?? 0) : 0), 0);
  const monthly = plan.items.filter((i) => i.block === "monthly" && isOn(i.id)).reduce((s, i) => s + ("price" in i ? (i.price ?? 0) : 0), 0);
  const results = plan.items.filter((i) => i.block === "results" && isOn(i.id));
  const base = results.reduce((s, i) => s + ("base" in i ? (i.base ?? 0) : 0), 0);
  const example = results.reduce((s, i) => s + ("perResult" in i ? (i.perResult ?? 0) * (i.volume ?? 0) : 0), 0);
  const toStart = oneTime / 2 + monthly + base;
  const typical = monthly + base + example;

  const toggle = (id: string, v: boolean) => {
    setOn((s) => ({ ...s, [id]: v }));
    setTick((t) => t + 1);
  };

  const blocks: { id: string; title: string }[] = [
    { id: "one_time", title: "کار یک‌باره" },
    { id: "monthly", title: "پلن ماهانه" },
    { id: "results", title: "پرداخت برای نتیجه" },
  ];

  return (
    <div className="dot-grid rounded-[20px] border border-border bg-bg p-3 md:p-5">
      <div className="overflow-hidden rounded-[14px] border border-border bg-surface shadow-[0_24px_60px_-36px_rgb(11_72_70/0.45)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <span className="inline-flex items-center rounded-full border border-border px-3 py-1 text-xs font-bold text-muted-foreground">{plan.tag}</span>
          <span className="text-[13px] text-muted-foreground">{plan.business}</span>
        </div>
        <div className="grid md:grid-cols-[1fr_260px]">
          <div className="px-4 pb-2">
            {blocks.map((b) => {
              const rows = plan.items.filter((i) => i.block === b.id);
              return (
                <div key={b.id} className="mt-4">
                  <p className="border-b-2 border-ink/80 pb-1.5 text-[15px] font-bold">{b.title}</p>
                  <ul>
                    {rows.map((it) => {
                      const locker = lockedBy(it.id);
                      const needsMissing = "requires" in it && it.requires && !isOn(it.requires);
                      const active = isOn(it.id);
                      const price =
                        "base" in it
                          ? `پایه ${m(it.base ?? 0)} میلیون + هر نوبت ${toFarsiDigits(Math.round((it.perResult ?? 0) * 1000))} هزار تومان`
                          : `${m(("price" in it ? it.price : 0) ?? 0)} میلیون تومان${it.block === "monthly" ? " در ماه" : ""}`;
                      return (
                        <li key={it.id} className="flex items-center justify-between gap-3 border-b border-border py-2.5 last:border-b-0">
                          <div className={cn("min-w-0 transition-opacity", !active && "opacity-50")}>
                            <p className="text-[15px] font-bold leading-7">{it.name}</p>
                            <p className="text-[13px] tabular-nums leading-6 text-muted-foreground">{price}</p>
                            {locker && (
                              <p className="mt-1 inline-flex items-center gap-1 text-[12px] text-brand">
                                <Lock aria-hidden className="size-3.5" /> لازم برای سیستم نوبت‌دهی
                              </p>
                            )}
                            {needsMissing && <p className="mt-1 text-[12px] text-muted-foreground">بدون سیستم نوبت‌دهی شمرده نمی‌شود</p>}
                          </div>
                          {!locker && !needsMissing && <Switch checked={on[it.id]} onChange={(v) => toggle(it.id, v)} label={`${it.name} در پلن باشد`} />}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
            <p className="mt-3 pb-2 text-[12px] leading-6 text-muted-foreground">{plan.costs}</p>
          </div>
          <dl className="flex flex-col gap-1 border-t border-border bg-bg/60 p-4 md:border-s md:border-t-0" aria-live="polite">
            {[
              { k: "برای شروع", v: toStart, help: "نصف کارهای یک‌باره + ماه اول" },
              { k: "ماه معمول بعد از آن", v: typical, help: "ماهانه + پایه + نتیجه‌ها در مثال" },
            ].map((t) => (
              <div key={`${t.k}-${tick}`} className="pp-total rounded-md py-2" data-changed={tick ? "" : undefined}>
                <dt className="text-sm font-medium">{t.k}</dt>
                <dd className="text-[26px] font-black leading-tight tabular-nums">
                  {m(t.v)} <span className="text-sm font-medium text-muted-foreground">میلیون تومان</span>
                </dd>
                <dd className="text-[12px] text-muted-foreground">{t.help}</dd>
              </div>
            ))}
            <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{plan.note}</p>
          </dl>
        </div>
      </div>
      <div className="mt-4 flex flex-col items-start gap-2 px-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] font-bold">{plan.caption}</p>
        <Button variant="ghost" href="/tashkhis">
          شروع تشخیص رایگان
        </Button>
      </div>
    </div>
  );
}
