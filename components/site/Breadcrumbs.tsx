import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

// Breadcrumbs + BreadcrumbList JSON-LD (services, industries, cases). RTL: the separator points left.

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://roiyan.com";

export function Breadcrumbs({ items, dark = false }: { items: { href: string; label: string }[]; dark?: boolean }) {
  const all = [{ href: "/", label: "رویان" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, item: `${SITE_URL}${it.href}` })),
  };
  return (
    <nav aria-label="مسیر صفحه" className="mb-6">
      <ol className={cn("flex flex-wrap items-center gap-1 text-[13px] leading-6", dark ? "text-white/70" : "text-muted-foreground")}>
        {all.map((it, i) => {
          const last = i === all.length - 1;
          return (
            <li key={it.href} className="inline-flex items-center gap-1">
              {last ? (
                <span aria-current="page" className={dark ? "text-white" : "text-ink"}>
                  {it.label}
                </span>
              ) : (
                <Link href={it.href} className={cn("inline-flex min-h-8 items-center underline-offset-4 hover:underline", dark ? "hover:text-white" : "hover:text-brand")}>
                  {it.label}
                </Link>
              )}
              {!last && <ChevronLeft aria-hidden className="size-3.5 opacity-60" />}
            </li>
          );
        })}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </nav>
  );
}
