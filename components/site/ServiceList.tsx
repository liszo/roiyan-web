import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { OutcomeUnit, Service } from "@/lib/api/types";
import { modelLabel, priceSummary } from "./PriceTag";
import { servicePath } from "@/lib/slugs";

// Ruled list of services (Ledger rule 3): name, result line, model, price. Prices from the API only.
export function ServiceList({ services, pillarSlug, units = [] }: { services: Service[]; pillarSlug: string; units?: OutcomeUnit[] }) {
  if (!services.length) return <p className="text-muted-foreground">خدمتی در این بخش نیست.</p>;
  return (
    <ul>
      {services.map((s) => (
        <li key={s.code} className="border-t border-border last:border-b">
          <Link
            href={servicePath(pillarSlug, s.code)}
            className="group grid gap-1 py-4 hover:bg-bg focus-visible:outline-3 focus-visible:outline-brand md:grid-cols-[1.2fr_1fr_auto] md:items-center md:gap-6 md:px-2"
          >
            <span>
              <span className="block text-base font-bold leading-8">{s.nameFa}</span>
              {s.resultLineFa && <span className="block text-[14px] leading-7 text-muted-foreground">{s.resultLineFa}</span>}
            </span>
            <span className="text-[14px] tabular-nums leading-7">
              <span className="me-2 rounded-full border border-border px-2 py-0.5 text-[12px] text-muted-foreground">{modelLabel[s.model]}</span>
              {priceSummary(s, units)}
            </span>
            <ArrowLeft aria-hidden className="hidden size-4 text-brand transition-transform group-hover:-translate-x-1 md:block" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
