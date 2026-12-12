import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./site.css";

/**
 * The one sticky bar per screen (DESIGN.md §5 rule 3), mobile only unless `always`.
 * `afterHero`: hidden until the first screen has scrolled away (CSS scroll timeline, no JS).
 * Pages that use it add bottom padding (pb-28) so the bar never covers the last content.
 */
export function StickyBar({ children, afterHero = false, always = false, className }: { children: ReactNode; afterHero?: boolean; always?: boolean; className?: string }) {
  return (
    <div
      data-after-hero={afterHero ? "" : undefined}
      className={cn(
        "site-sticky fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur",
        !always && "md:hidden",
        className,
      )}
    >
      {children}
    </div>
  );
}
