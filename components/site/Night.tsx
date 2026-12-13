import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { cta as ctaCopy } from "@/lib/copy/site";
import "./night.css";

// NIGHT surfaces and the scan-line motif (DESIGN.md §12.12). Server components, CSS-only motion.

export function NightSection({
  children,
  aurora = true,
  grain = true,
  className,
  as: Tag = "section",
  ...rest
}: {
  children: ReactNode;
  aurora?: boolean;
  grain?: boolean;
  className?: string;
  as?: "section" | "div" | "footer";
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag data-aurora={aurora ? "" : undefined} data-grain={grain ? "" : undefined} className={cn("night", className)} {...rest}>
      {children}
    </Tag>
  );
}

/** The luminous hairline where NIGHT meets PAPER. */
export function NightSeam({ className }: { className?: string }) {
  return <div aria-hidden className={cn("night-seam", className)} />;
}

/** Hairline with a light travelling right → left: dividers, waiting states, the CTA band. */
export function ScanLine({ tone = "night", className }: { tone?: "night" | "paper"; className?: string }) {
  return <div aria-hidden data-tone={tone} className={cn("scan-line", className)} />;
}

/** «رایگان · حدود ۴ دقیقه · بدون تعهد» — true micro-copy beside a primary CTA (MASTER_BRIEF §9.2). */
export function TrustStrip({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] leading-6", dark ? "text-white/75" : "text-muted-foreground", className)}>
      {ctaCopy.trust.map((t) => (
        <li key={t} className="inline-flex items-center gap-1.5">
          <Check aria-hidden className={cn("size-3.5", dark ? "text-[#8fe3dc]" : "text-brand")} strokeWidth={3} />
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Closing CTA band: NIGHT, scan line, one action (plus the quieter «رزرو تماس»). */
export function CtaBand({
  title,
  lead,
  href = "/tashkhis",
  label = ctaCopy.start,
  secondary = { href: "/rezerv", label: ctaCopy.book },
}: {
  title: string;
  lead?: string;
  href?: string;
  label?: string;
  secondary?: { href: string; label: string } | null;
}) {
  return (
    <NightSection data-cta-zone="" className="px-4 py-14 md:px-10 md:py-20" aria-labelledby="cta-band-title">
      <div className="mx-auto max-w-[1120px]">
        <ScanLine className="mb-10" />
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[600px]">
            <h2 id="cta-band-title" className="text-balance text-[26px] font-bold leading-[1.55] md:text-[40px] md:leading-[1.4]">
              {title}
            </h2>
            {lead && <p className="mt-3 text-base leading-[1.85] text-white/80">{lead}</p>}
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button variant="hero" href={href}>
                {label}
              </Button>
              {secondary && (
                <Button variant="ghost-night" href={secondary.href}>
                  {secondary.label}
                </Button>
              )}
            </div>
            <TrustStrip dark />
          </div>
        </div>
      </div>
    </NightSection>
  );
}

/** Quiet NIGHT header for inner pages (no 3D: the 3D budget belongs to the home page). */
export function PageHero({
  eyebrow,
  title,
  lead,
  children,
  breadcrumbs,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
  breadcrumbs?: ReactNode;
}) {
  return (
    <NightSection className="px-4 pb-14 pt-24 md:px-10 md:pb-20 md:pt-28">
      <div className="mx-auto max-w-[1120px]">
        {breadcrumbs}
        {eyebrow && <p className="mb-4 text-sm font-medium text-[#8fe3dc]">{eyebrow}</p>}
        <h1 className="max-w-[820px] text-balance text-[30px] font-extrabold leading-[1.45] md:text-[48px] md:leading-[1.3]">{title}</h1>
        {lead && <p className="mt-4 max-w-[640px] text-base leading-[1.9] text-white/80 md:text-lg">{lead}</p>}
        {children && <div className="mt-8">{children}</div>}
        <ScanLine className="mt-12" />
      </div>
    </NightSection>
  );
}
