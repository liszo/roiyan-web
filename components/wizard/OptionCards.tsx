"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Option } from "@/lib/wizard/flow";
import "./wizard.css";

// Option cards (kit #10 · DESIGN.md §7): large tappable rows that ARE native radios or checkboxes,
// so keyboard, labels and screen-reader roles come from the browser. Selected = brand tint + brand border
// + check (never the action colour; never colour alone). Multi-select shows its limit before it is hit.

export function OptionCards({
  name,
  options,
  value,
  onChange,
  multiple = false,
  max,
  columns = 1,
  limitMessage,
  describedBy,
}: {
  name: string;
  options: Option[];
  value: string[];
  onChange: (next: string[]) => void;
  multiple?: boolean;
  max?: number;
  /** 2 = short chips two per row (long single lists such as industry). */
  columns?: 1 | 2;
  limitMessage?: string;
  describedBy?: string;
}) {
  const [limitHit, setLimitHit] = React.useState(false);
  const full = multiple && max !== undefined && value.length >= max;
  const msgId = React.useId();

  function toggle(v: string, checked: boolean) {
    if (!multiple) {
      onChange([v]);
      return;
    }
    if (checked && full) {
      setLimitHit(true);
      return;
    }
    setLimitHit(false);
    onChange(checked ? [...value, v] : value.filter((x) => x !== v));
  }

  return (
    <div>
      <div className={cn("grid gap-2.5", columns === 2 && "grid-cols-2")} aria-describedby={[describedBy, limitHit ? msgId : undefined].filter(Boolean).join(" ") || undefined}>
        {options.map((o) => {
          const on = value.includes(o.value);
          const blocked = full && !on;
          return (
            <label
              key={o.value}
              className={cn(
                "wz-option group/opt relative flex cursor-pointer select-none items-center gap-3 rounded-[12px] border bg-surface",
                columns === 2 ? "min-h-14 px-3 py-2" : "min-h-14 px-4 py-2.5",
                on ? "border-brand bg-brand-tint" : blocked ? "border-dashed border-border text-muted-foreground" : "border-border hover:border-brand/50",
                "has-focus-visible:ring-3 has-focus-visible:ring-brand/60 has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-bg",
              )}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name}
                value={o.value}
                checked={on}
                onChange={(e) => toggle(o.value, e.target.checked)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "wz-check flex size-5 shrink-0 items-center justify-center border-[1.5px]",
                  multiple ? "rounded-[5px]" : "rounded-full",
                  on ? "border-brand bg-brand text-white" : "border-muted-foreground/70 bg-surface",
                )}
              >
                {on && <Check className="size-3.5" strokeWidth={3} />}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className={cn("leading-7", columns === 2 ? "text-[15px]" : "text-base", on ? "font-bold text-brand" : "font-medium text-ink")}>{o.label}</span>
                {o.hint && <span className="text-[13px] leading-6 text-muted-foreground">{o.hint}</span>}
              </span>
            </label>
          );
        })}
      </div>
      <p id={msgId} role="status" className={cn("text-sm leading-6 text-warning", limitHit ? "mt-3" : "sr-only")}>
        {limitHit ? limitMessage : ""}
      </p>
    </div>
  );
}

/** A short single-choice question drawn as pill chips (Org screen 7 and screen 8 groups). */
export function ChipQuestion({
  name,
  question,
  hint,
  options,
  value,
  onChange,
}: {
  name: string;
  question: string;
  hint?: string;
  options: Option[];
  value?: string;
  onChange: (v: string) => void;
}) {
  const hintId = React.useId();
  return (
    <fieldset className="flex flex-col gap-2.5" aria-describedby={hint ? hintId : undefined}>
      <legend className="mb-2.5 text-base font-bold leading-8 text-ink">{question}</legend>
      {hint && (
        <p id={hintId} className="-mt-1.5 mb-1 text-[13px] leading-6 text-muted-foreground">
          {hint}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value === o.value;
          return (
            <label
              key={o.value}
              className={cn(
                "wz-option inline-flex min-h-11 cursor-pointer select-none items-center gap-2 rounded-full border px-4 py-2 text-[15px] leading-6",
                on ? "border-brand bg-brand-tint font-bold text-brand" : "border-border bg-surface text-ink hover:border-brand/50",
                "has-focus-visible:ring-3 has-focus-visible:ring-brand/60 has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-bg",
              )}
            >
              <input type="radio" name={name} value={o.value} checked={on} onChange={() => onChange(o.value)} className="sr-only" />
              {on && (
                <span aria-hidden className="wz-check inline-flex">
                  <Check className="size-4" strokeWidth={3} />
                </span>
              )}
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
