import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { CtaBand, PageHero } from "@/components/site/Night";
import { PillarIcon } from "@/components/site/PillarIcon";
import { Section, SectionHeading } from "@/components/site/Section";
import { ServiceList } from "@/components/site/ServiceList";
import { DataError } from "@/components/site/DataError";
import { getServices } from "@/lib/api/client";
import { load } from "@/lib/api/load";
import { pillarCopy } from "@/lib/copy/pillars";
import { validityLine } from "@/lib/copy/site";
import { currentMonth } from "@/lib/copy/time";
import { pillarPath } from "@/lib/slugs";

// /khadamat — services archive (skeleton for build pack prompt 8: filters, search and bundles come next).
export const metadata: Metadata = {
  title: "خدمات و قیمت‌ها",
  description: "شش بخش خدمات رویان، هر کدام با مشکلی که حل می‌کند و قیمت روشن به تومان.",
  alternates: { canonical: "/khadamat" },
};

export default async function KhadamatPage() {
  const month = await currentMonth();
  return (
    <>
      <PageHero eyebrow="خدمات" title="خدمات و قیمت‌ها، بر اساس مشکلی که حل می‌کنند" lead={`هر قیمت می‌گوید شامل چیست. ${validityLine(month)}`}>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {pillarCopy.map((p) => (
            <li key={p.code}>
              <Link href={pillarPath(p.slug)} className="group flex items-center gap-3 rounded-[12px] border border-white/15 bg-white/[0.04] p-3 hover:bg-white/[0.08] focus-visible:outline-3 focus-visible:outline-[#8fe3dc]">
                <PillarIcon code={p.code} className="size-7 shrink-0 text-[#8fe3dc]" />
                <span>
                  <span className="block font-bold">{p.problem}</span>
                  <span className="block text-[13px] text-white/65">{p.name}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </PageHero>
      {pillarCopy.map((p, i) => (
        <Section key={p.code} index={i + 1} label={p.name} id={`p-${p.slug}`} className={i ? "border-t border-border bg-surface" : "bg-surface"}>
          <SectionHeading id={`p-${p.slug}`} lead={p.fix}>
            {p.problem}
          </SectionHeading>
          <Suspense fallback={<ListSkeleton />}>
            <PillarServices code={p.code} slug={p.slug} />
          </Suspense>
        </Section>
      ))}
      <CtaBand title="نمی‌دانید کدام خدمت؟" lead="تشخیص رایگان، از روی پاسخ‌های شما، خدمت‌ها و قیمت‌های لازم را کنار هم می‌گذارد." />
    </>
  );
}

async function PillarServices({ code, slug }: { code: string; slug: string }) {
  await connection();
  const res = await load("khadamat/services", () => getServices());
  if (!res.ok) return <DataError what="فهرست خدمت‌ها" reference={res.ref} />;
  return <ServiceList services={res.data.filter((s) => s.pillarCode === code)} pillarSlug={slug} />;
}

function ListSkeleton() {
  return <div className="h-40 rounded-[12px] border border-border bg-bg" aria-busy="true" />;
}
