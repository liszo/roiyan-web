"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { OutcomeUnit, Service } from "@/lib/api/types";
import { track } from "@/lib/analytics";
import { pillarCopy } from "@/lib/copy/pillars";
import { archiveCopy, groupLabel } from "@/lib/copy/services";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { normalizeFa } from "@/lib/search";
import { servicePath } from "@/lib/slugs";
import { cn } from "@/lib/utils";
import { modelLabel, priceSummary } from "./PriceTag";

// All catalog services with a sticky filter bar (fix pack C §4b–c): pillar tabs, buyer-group chips
// (default from ?g=), pricing model, and a Persian-normalizing search. Sticky from tablet width up; on a
// phone it scrolls away (three rows of chips would cover a third of the screen). The URL mirrors the filters
// (?p=&g=&m=&q=) so a filtered view can be shared. Prices come from the API only.

const models = [
  { code: "F", label: "قیمت ثابت" },
  { code: "M", label: "ماهانه" },
  { code: "H", label: "نتیجه‌محور" },
  { code: "S", label: "بعد از تشخیص" },
] as const;

type Filters = { p: string; g: string; m: string; q: string };

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-[14px] font-medium transition-colors focus-visible:outline-3 focus-visible:outline-brand",
        on ? "border-brand bg-brand text-white" : "border-border bg-surface hover:border-brand/40",
      )}
    >
      {children}
    </button>
  );
}

export function ServiceExplorer({ services, units = [] }: { services: Service[]; units?: OutcomeUnit[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [f, setF] = React.useState<Filters>(() => ({
    p: params.get("p") ?? "",
    g: /^G[1-4]$/.test(params.get("g") ?? "") ? (params.get("g") as string) : "",
    m: params.get("m") ?? "",
    q: params.get("q") ?? "",
  }));

  const update = (next: Partial<Filters>) => {
    const merged = { ...f, ...next };
    setF(merged);
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    router.replace(`${pathname}${sp.size ? `?${sp}` : ""}#all`, { scroll: false });
    if (!("q" in next)) track("services_filter", { pillar: merged.p, group: merged.g, model: merged.m });
  };

  const q = normalizeFa(f.q).replace(/ /g, "");
  const shown = services.filter(
    (s) =>
      s.model !== "FREE" &&
      (!f.p || s.pillarCode === f.p) &&
      (!f.g || s.groups.includes(f.g as never)) &&
      (!f.m || s.model === f.m) &&
      (!q || normalizeFa(`${s.nameFa} ${s.resultLineFa ?? ""}`).replace(/ /g, "").includes(q)),
  );
  const byPillar = pillarCopy.map((p) => ({ p, list: shown.filter((s) => s.pillarCode === p.code) })).filter((x) => x.list.length);

  return (
    <div>
      <div className="-mx-4 border-b md:sticky md:top-16 md:z-30 border-border bg-surface/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-surface/85 md:-mx-10 md:px-10">
        <div className="flex flex-col gap-2">
          <label className="flex min-h-11 items-center gap-2 rounded-[10px] border border-border bg-surface px-3 focus-within:outline-3 focus-within:outline-brand">
            <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            <span className="sr-only">جست‌وجو در خدمت‌ها</span>
            <input
              type="text"
              inputMode="search"
              value={f.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder={archiveCopy.searchPlaceholder}
              className="h-11 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
            />
          </label>
          <div role="group" aria-label="بخش" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
            <Chip on={!f.p} onClick={() => update({ p: "" })}>
              همهٔ بخش‌ها
            </Chip>
            {pillarCopy.map((p) => (
              <Chip key={p.code} on={f.p === p.code} onClick={() => update({ p: f.p === p.code ? "" : p.code })}>
                {p.name}
              </Chip>
            ))}
          </div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
            <div role="group" aria-label="برای چه کسی" className="flex gap-2">
              {(["G1", "G2", "G4", "G3"] as const).map((g) => (
                <Chip key={g} on={f.g === g} onClick={() => update({ g: f.g === g ? "" : g })}>
                  {groupLabel[g]}
                </Chip>
              ))}
            </div>
            <span aria-hidden className="mx-1 w-px shrink-0 bg-border" />
            <div role="group" aria-label="مدل قیمت" className="flex gap-2">
              {models.map((m) => (
                <Chip key={m.code} on={f.m === m.code} onClick={() => update({ m: f.m === m.code ? "" : m.code })}>
                  {m.label}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-[14px] text-muted-foreground" aria-live="polite">
        {toFarsiDigits(shown.length)} خدمت
      </p>

      {byPillar.length ? (
        byPillar.map(({ p, list }) => (
          <section key={p.code} aria-labelledby={`all-${p.code}`} className="mt-6">
            <h3 id={`all-${p.code}`} className="flex flex-wrap items-baseline gap-x-3 text-lg font-bold leading-8">
              {p.name}
              <span className="text-[14px] font-normal text-muted-foreground">{p.problem}</span>
            </h3>
            <ul className="mt-2">
              {list.map((s) => (
                <li key={s.code} className="border-t border-border last:border-b">
                  <Link
                    href={servicePath(p.slug, s.code)}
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
          </section>
        ))
      ) : (
        <div className="mt-6 rounded-[12px] border border-border bg-bg p-5">
          <p className="font-bold">{archiveCopy.empty}</p>
          <p className="mt-2 text-[15px] leading-8 text-muted-foreground">فیلترها را کمتر کنید، یا بگذارید تشخیص رایگان بگوید چه لازم دارید.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button variant="action" href="/tashkhis">
              شروع تشخیص رایگان
            </Button>
            <Button variant="ghost" href="/rezerv">
              رزرو تماس
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
