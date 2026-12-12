"use client";

import { cn } from "@/lib/utils";
import "./plan.css";

/** On/off switch for a plan line (kit #14). Pill, 44 px tap area, visible state text — never colour alone. */
export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (on: boolean) => void;
  /** aria-label: «{service} در پلن باشد» */
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group/sw flex min-h-11 shrink-0 items-center gap-2 rounded-full ps-1 pe-0 text-sm font-medium disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <span className={cn("whitespace-nowrap text-[13px] leading-5", checked ? "text-brand" : "text-muted-foreground")} aria-hidden>
        {checked ? "در پلن" : "بیرون از پلن"}
      </span>
      <span
        aria-hidden
        style={{ ["--track" as string]: "44px", ["--knob" as string]: "22px" }}
        className={cn("pl-switch relative flex h-7 w-11 items-center rounded-full px-[3px]", checked ? "bg-brand" : "bg-[#c9d4d3]", disabled && "opacity-60")}
      >
        <span className="block size-[22px] rounded-full bg-white shadow-[0_1px_3px_rgb(11_72_70/0.35)]" />
      </span>
    </button>
  );
}
