import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { toFarsiDigits } from "@/lib/farsiNumerals";

// Ledger section shell (DESIGN.md §12 rule 2): a numbered label «۰۲ · روش کار» with a top rule,
// in a sticky side column on desktop and above the heading on mobile.

export function indexLabel(n: number) {
  return toFarsiDigits(String(n).padStart(2, "0"));
}

export function Section({
  children,
  index,
  label,
  id,
  dark = false,
  className,
}: {
  children: ReactNode;
  index: number;
  label: string;
  id?: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={cn("px-4 py-12 md:px-10 md:py-[72px]", dark && "bg-brand-dark text-white", className)}>
      <div className="mx-auto grid max-w-[1120px] gap-6 md:grid-cols-[200px_1fr] md:gap-10">
        <p className={cn("flex items-center gap-3 self-start border-t-2 border-current pt-3 text-sm font-medium md:sticky md:top-24", dark ? "text-white/80" : "text-brand")}>
          <span className="tabular-nums">{indexLabel(index)}</span>
          <span>{label}</span>
        </p>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

export function SectionHeading({ id, children, lead, dark = false }: { id?: string; children: ReactNode; lead?: ReactNode; dark?: boolean }) {
  return (
    <div className="mb-8 max-w-[680px]">
      <h2 id={id ? `${id}-title` : undefined} className={cn("text-[22px] font-bold leading-[1.7] md:text-[28px] md:leading-[1.65]", dark ? "text-white" : "text-ink")}>
        {children}
      </h2>
      {lead && <p className={cn("mt-2 text-base leading-[1.85]", dark ? "text-white/80" : "text-muted-foreground")}>{lead}</p>}
    </div>
  );
}

/** A ruled row with a small brand index (rule 3). */
export function RuledRow({ index, children, dark = false }: { index: number; children: ReactNode; dark?: boolean }) {
  return (
    <li className={cn("grid grid-cols-[2rem_1fr] gap-3 border-t py-4 md:grid-cols-[3rem_1fr]", dark ? "border-white/15" : "border-border")}>
      <span className={cn("pt-0.5 text-sm font-medium tabular-nums", dark ? "text-white/70" : "text-brand")}>{indexLabel(index)}</span>
      <div className="min-w-0">{children}</div>
    </li>
  );
}

/** «نمونه» label for every illustrative number (CLAUDE.md rule 9). */
export function SampleTag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">{children}</span>
  );
}
