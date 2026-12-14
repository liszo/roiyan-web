import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { FeaturedService } from "@/lib/api/types";
import { formatTomanShort } from "@/lib/money";
import { cn } from "@/lib/utils";
import { FamilyIcon } from "./FamilyIcon";
import { familyPath } from "./menu-data";

// Popular services as a dense, scannable grid (fix pack C §4a): icon, name, outcome, «از …» price.
// A family has no price of its own; `from` is the lowest whole-service price of its members (from the API).

/** «از ۶ میلیون تومان · ماهانه از ۳ میلیون تومان», or «قیمت بعد از تشخیص». */
export function familyFromLine(from: FeaturedService["from"]): string {
  const parts: string[] = [];
  if (from.oneTime) parts.push(`از ${formatTomanShort(from.oneTime)}`);
  if (from.monthly) parts.push(`ماهانه از ${formatTomanShort(from.monthly)}`);
  if (from.hasResultsPricing) parts.push("یا نتیجه‌محور");
  return parts.length ? parts.join(" · ") : "قیمت بعد از تشخیص";
}

export function FamilyGrid({
  families,
  dark = false,
  query = "",
  className,
}: {
  families: FeaturedService[];
  dark?: boolean;
  /** Appended to every link, e.g. "?g=G2" so the family page shows that group's services. */
  query?: string;
  className?: string;
}) {
  return (
    <ul className={cn("grid gap-2 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {families.map((f) => (
        <li key={f.slug}>
          <Link
            href={familyPath(f.slug) + query}
            className={cn(
              "group flex h-full flex-col gap-2 rounded-[12px] border p-4 transition-colors focus-visible:outline-3",
              dark
                ? "border-white/15 bg-white/[0.04] hover:bg-white/[0.08] focus-visible:outline-[#8fe3dc]"
                : "border-border bg-surface hover:border-brand/40 hover:bg-bg focus-visible:outline-brand",
            )}
          >
            <span className="flex items-center gap-2">
              <FamilyIcon name={f.icon} className={cn("size-5 shrink-0", dark ? "text-[#8fe3dc]" : "text-brand")} />
              <span className="font-bold leading-7">{f.labelFa}</span>
            </span>
            <span className={cn("flex-1 text-[14px] leading-7", dark ? "text-white/70" : "text-muted-foreground")}>{f.outcomeLineFa}</span>
            <span className="flex items-center justify-between gap-2">
              <span className={cn("text-[13px] font-bold tabular-nums", dark ? "text-white/90" : "text-ink")}>{familyFromLine(f.from)}</span>
              <ArrowLeft aria-hidden className={cn("size-4 shrink-0 transition-transform group-hover:-translate-x-1", dark ? "text-[#8fe3dc]" : "text-brand")} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
