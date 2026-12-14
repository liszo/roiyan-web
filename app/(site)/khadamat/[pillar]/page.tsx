import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { CtaBand, PageHero } from "@/components/site/Night";
import { Section, SectionHeading } from "@/components/site/Section";
import { ServiceList } from "@/components/site/ServiceList";
import { DataError } from "@/components/site/DataError";
import { getServices } from "@/lib/api/client";
import { load } from "@/lib/api/load";
import { pillarBySlug, pillarCopy } from "@/lib/copy/pillars";
import { validityLine } from "@/lib/copy/site";
import { currentMonth } from "@/lib/copy/time";

// /khadamat/[pillar] — pillar page (skeleton for build pack prompt 8.2).
export function generateStaticParams() {
  return pillarCopy.map((p) => ({ pillar: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/khadamat/[pillar]">): Promise<Metadata> {
  const p = pillarBySlug((await params).pillar);
  if (!p) return {};
  return { title: `${p.name}: ${p.problem}`, description: p.fix, alternates: { canonical: `/khadamat/${p.slug}` } };
}

export default function PillarPage({ params }: PageProps<"/khadamat/[pillar]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-night" />}>
      <PillarContent params={params} />
    </Suspense>
  );
}

async function PillarContent({ params }: { params: PageProps<"/khadamat/[pillar]">["params"] }) {
  const p = pillarBySlug((await params).pillar);
  if (!p) notFound();
  const month = await currentMonth();
  return (
    <>
      <PageHero eyebrow={p.name} title={p.problem} lead={`${p.fix} ${validityLine(month)}`} breadcrumbs={<Breadcrumbs dark items={[{ href: "/khadamat", label: "خدمات" }, { href: `/khadamat/${p.slug}`, label: p.name }]} />} />
      <Section index={1} label="خدمت‌ها" id="services" className="bg-surface">
        <SectionHeading id="services">خدمت‌های {p.name}</SectionHeading>
        <Suspense fallback={<div className="h-40 rounded-[12px] border border-border bg-bg" aria-busy="true" />}>
          <Services code={p.code} slug={p.slug} />
        </Suspense>
      </Section>
      <CtaBand title="از تشخیص شروع کنید" lead="پلن شما فقط خدمت‌هایی را دارد که مشکل اصلی‌تان را حل می‌کنند." />
    </>
  );
}

async function Services({ code, slug }: { code: string; slug: string }) {
  await connection();
  const res = await load(`khadamat/${slug}`, () => getServices());
  if (!res.ok) return <DataError what="فهرست خدمت‌ها" reference={res.ref} />;
  return <ServiceList services={res.data.filter((s) => s.pillarCode === code)} pillarSlug={slug} />;
}
