import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { CtaBand, NightSection } from "@/components/site/Night";
import { PriceTag, modelLabel } from "@/components/site/PriceTag";
import { Section, SectionHeading } from "@/components/site/Section";
import { DataError } from "@/components/site/DataError";
import { getService, getUnits } from "@/lib/api/client";
import { load, logApiFailure } from "@/lib/api/load";
import { pillarBySlug } from "@/lib/copy/pillars";
import { currentMonth } from "@/lib/copy/time";

// /khadamat/[pillar]/[service] — service detail (skeleton for build pack prompt 8.3: problem headline,
// inclusions, how it works by model, complements, FAQ and JSON-LD come with the content records).

const groupLabel: Record<string, string> = { G1: "کسب‌وکار کوچک", G2: "سازمان", G3: "راه‌اندازی", G4: "متخصص مستقل" };

export const metadata: Metadata = {};

export default function ServicePage({ params }: PageProps<"/khadamat/[slug]/[service]">) {
  return (
    <Suspense fallback={<NightSection className="min-h-[50vh]">{null}</NightSection>}>
      <ServiceDetail params={params} />
    </Suspense>
  );
}

async function ServiceDetail({ params }: { params: PageProps<"/khadamat/[slug]/[service]">["params"] }) {
  await connection();
  const { slug: pillar, service: code } = await params;
  const p = pillarBySlug(pillar);
  if (!p || !/^[a-z]{2}\d{1,2}$/i.test(code)) notFound();
  const [res, month, units] = await Promise.all([
    load(`khadamat/${pillar}/${code}`, () => getService(code.toUpperCase())),
    currentMonth(),
    // Units only refine an H price tag; without them the tag falls back to the service's own range.
    getUnits().catch((e) => (logApiFailure("service/units", e), [])),
  ]);
  if (!res.ok)
    return (
      <NightSection className="px-4 pb-14 pt-24 md:px-10 md:pt-28">
        <div className="mx-auto max-w-[1120px] text-ink">
          <h1 className="sr-only">خدمات رویان</h1>
          <DataError what="اطلاعات این خدمت" reference={res.ref} />
        </div>
      </NightSection>
    );
  const s = res.data;
  if (!s || s.pillarCode !== p.code) notFound();

  return (
    <>
      <title>{`${s.nameFa} · رویان`}</title>
      <NightSection className="px-4 pb-14 pt-24 md:px-10 md:pb-20 md:pt-28">
        <div className="mx-auto grid max-w-[1120px] gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <Breadcrumbs dark items={[{ href: "/khadamat", label: "خدمات" }, { href: `/khadamat/${p.slug}`, label: p.name }, { href: `/khadamat/${p.slug}/${code.toLowerCase()}`, label: s.nameFa }]} />
            <p className="mb-3 text-sm font-medium text-[#8fe3dc]">{p.problem}</p>
            <h1 className="text-balance text-[30px] font-extrabold leading-[1.45] md:text-[44px] md:leading-[1.3]">{s.nameFa}</h1>
            {s.resultLineFa && <p className="mt-4 max-w-[600px] text-lg leading-[1.9] text-white/80">{s.resultLineFa}</p>}
          </div>
          <PriceTag service={s} month={month} units={units} className="text-ink" />
        </div>
      </NightSection>
      <Section index={1} label="برای چه کسی" id="who" className="bg-surface">
        <SectionHeading id="who">برای چه کسی است</SectionHeading>
        <ul className="flex flex-wrap gap-2">
          {s.groups.map((g) => (
            <li key={g} className="rounded-full border border-border bg-bg px-4 py-2 text-[15px]">
              {groupLabel[g] ?? g}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[15px] leading-8 text-muted-foreground">
          مدل قیمت: {modelLabel[s.model]}.{s.model === "H" ? " بخشی از هزینه فقط بابت نتیجهٔ تأییدشده است، با سقف ماهانه و حداقل سه ماه." : ""}
          {s.partnerDelivered ? " این خدمت با همکار تخصصی انجام می‌شود." : ""}
        </p>
        {/* [TODO prompt 8] what changes, inclusions in Persian, how it works by model, complements, FAQ + JSON-LD. */}
      </Section>
      <CtaBand
        title="ببینید این خدمت در پلن شما لازم است یا نه"
        lead="تشخیص رایگان می‌گوید کدام خدمت‌ها مشکل اصلی شما را حل می‌کنند."
        href={`/tashkhis?service=${s.code}`}
      />
    </>
  );
}
