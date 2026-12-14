import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { DataError } from "@/components/site/DataError";
import { FamilyGrid } from "@/components/site/FamilyGrid";
import { CtaBand, PageHero } from "@/components/site/Night";
import { Section, SectionHeading } from "@/components/site/Section";
import { ServiceExplorer } from "@/components/site/ServiceExplorer";
import { getBundles, getFeatured, getServices, getUnits } from "@/lib/api/client";
import { load } from "@/lib/api/load";
import { archiveCopy, groupLabel } from "@/lib/copy/services";
import { validityLine } from "@/lib/copy/site";
import { currentMonth } from "@/lib/copy/time";
import { servicePathByPillarCode } from "@/lib/slugs";

// /khadamat — services archive (fix pack C §4): (a) popular services as the primary navigation on the
// NIGHT intro, (b–c) every catalog service with a sticky filter bar, (d) bundles, (e) «not sure» → wizard.

export const metadata: Metadata = {
  title: "خدمات و قیمت‌ها",
  description: "خدمات رویان با اسمی که می‌شناسید: طراحی سایت، سئو، تبلیغات، نوبت‌دهی آنلاین و بیشتر، هر کدام با قیمت روشن به تومان.",
  alternates: { canonical: "/khadamat" },
};

export default async function KhadamatPage() {
  const month = await currentMonth();
  return (
    <>
      <PageHero eyebrow="خدمات" title={archiveCopy.title} lead={`${archiveCopy.lead} ${validityLine(month)}`}>
        <h2 className="mb-3 text-[15px] font-bold text-white/80">{archiveCopy.popular}</h2>
        <Suspense fallback={<div className="h-64 rounded-[12px] border border-white/10" aria-busy="true" />}>
          <Popular />
        </Suspense>
      </PageHero>

      <Section index={1} label={archiveCopy.all} id="all" className="bg-surface">
        <SectionHeading id="all">{archiveCopy.all}</SectionHeading>
        <Suspense fallback={<div className="h-64 rounded-[12px] border border-border bg-bg" aria-busy="true" />}>
          <AllServices />
        </Suspense>
      </Section>

      <Section index={2} label="بسته‌ها" id="bundles" className="border-t border-border bg-surface">
        <SectionHeading id="bundles" lead={archiveCopy.bundlesLead}>
          {archiveCopy.bundles}
        </SectionHeading>
        <Suspense fallback={<div className="h-40 rounded-[12px] border border-border bg-bg" aria-busy="true" />}>
          <Bundles />
        </Suspense>
      </Section>

      <CtaBand title={archiveCopy.unsureTitle} lead={archiveCopy.unsureLead} />
    </>
  );
}

async function Popular() {
  await connection();
  const res = await load("khadamat/featured", () => getFeatured());
  if (!res.ok) return <DataError what="خدمات پرطرفدار" reference={res.ref} className="text-ink" />;
  return <FamilyGrid families={res.data} dark />;
}

async function AllServices() {
  await connection();
  const res = await load("khadamat/services", () => Promise.all([getServices(), getUnits()]));
  if (!res.ok) return <DataError what="فهرست خدمت‌ها" reference={res.ref} />;
  // useSearchParams in the explorer needs its own boundary (Next.js 16).
  return (
    <Suspense fallback={null}>
      <ServiceExplorer services={res.data[0]} units={res.data[1]} />
    </Suspense>
  );
}

async function Bundles() {
  await connection();
  const res = await load("khadamat/bundles", () => Promise.all([getBundles(), getServices()]));
  if (!res.ok) return <DataError what="بسته‌ها" reference={res.ref} />;
  const [bundles, services] = res.data;
  const byCode = new Map(services.map((s) => [s.code, s]));
  return (
    <ul className="grid gap-3 md:grid-cols-3">
      {bundles.map((b) => (
        <li key={b.code} className="flex flex-col rounded-[12px] border border-border bg-bg p-5">
          <p className="text-lg font-bold leading-8">{b.nameFa}</p>
          <p className="mt-1 text-[14px] text-muted-foreground">برای: {b.groups.map((g) => groupLabel[g] ?? g).join("، ")}</p>
          <ul className="mt-3 flex flex-col gap-1">
            {b.services
              .map((c) => byCode.get(c))
              .filter((s) => s !== undefined)
              .map((s) => (
                <li key={s.code}>
                  <Link href={servicePathByPillarCode(s.pillarCode, s.code)} className="inline-flex min-h-9 items-center text-[15px] text-brand underline-offset-4 hover:underline">
                    {s.nameFa}
                  </Link>
                </li>
              ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
