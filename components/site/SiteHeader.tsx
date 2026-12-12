import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Site header (kit #07). Wordmark + one secondary action. The primary action lives in the page
// (hero, sticky bar), so the header never competes with it (DESIGN.md §5 rule 3).

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex min-h-11 items-baseline gap-3 rounded-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand", className)}>
      <span className="text-2xl font-bold text-brand">رویان</span>
      <span className="hidden text-sm text-muted-foreground sm:inline">تشخیص و رشد کسب‌وکار</span>
    </Link>
  );
}

export function SiteHeader({ action, tone = "light" }: { action?: ReactNode; tone?: "light" | "app" }) {
  return (
    <header className={cn("sticky top-0 z-30 border-b", tone === "app" ? "border-border bg-bg/95 backdrop-blur" : "border-ink/80 bg-surface/95 backdrop-blur")}>
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-4 md:px-10">
        <Wordmark />
        {action}
      </div>
    </header>
  );
}
