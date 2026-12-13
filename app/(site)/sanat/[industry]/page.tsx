import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { CtaBand, PageHero } from "@/components/site/Night";
import { RuledRow, Section, SectionHeading } from "@/components/site/Section";
import { industries, industryBySlug } from "@/lib/copy/industries";

// /sanat/[industry] — industry page (docs/12 §3–§4; skeleton for build pack prompt 8.4).
export function generateStaticParams() {
  return industries.map((i) => ({ industry: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/sanat/[industry]">): Promise<Metadata> {
  const i = industryBySlug((await params).industry);
  if (!i) return {};
  return { title: i.name, description: `«${i.leak}» — ${i.firstStep}`, alternates: { canonical: `/sanat/${i.slug}` } };
}

export default function IndustryPage({ params }: PageProps<"/sanat/[industry]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-night" />}>
      <IndustryContent params={params} />
    </Suspense>
  );
}

async function IndustryContent({ params }: { params: PageProps<"/sanat/[industry]">["params"] }) {
  const i = industryBySlug((await params).industry);
  if (!i) notFound();
  const start = `/tashkhis?g=${i.groups[0]}&industry=${i.wizard}`;
  return (
    <>
      <PageHero eyebrow={i.name} title={`«${i.leak}»`} lead={i.firstStep} breadcrumbs={<Breadcrumbs dark items={[{ href: "/sanat", label: "صنایع" }, { href: `/sanat/${i.slug}`, label: i.name }]} />} />
      <Section index={1} label="نشتی‌ها" id="leaks" className="bg-surface">
        <SectionHeading id="leaks">معمولاً مشتری کجا از دست می‌رود</SectionHeading>
        <ol>
          {i.leaks.map((l, n) => (
            <RuledRow key={l} index={n + 1}>
              <p className="text-base leading-8">{l}</p>
            </RuledRow>
          ))}
        </ol>
      </Section>
      <Section index={2} label="شروع" id="first" className="border-t border-border bg-surface">
        <SectionHeading id="first">معمولاً از کجا شروع می‌کنیم</SectionHeading>
        <p className="max-w-[680px] text-lg leading-[1.9]">{i.firstStep}</p>
        {i.results && <p className="mt-4 max-w-[680px] text-base leading-8 text-muted-foreground">پرداخت برای نتیجه: {i.results}</p>}
        {i.season && <p className="mt-4 max-w-[680px] text-base leading-8 text-muted-foreground">فصل: {i.season}</p>}
      </Section>
      <CtaBand title={`تشخیص برای ${i.name}`} lead="پلن شما از روی پاسخ‌های خودتان ساخته می‌شود، نه از روی این صفحه." href={start} />
    </>
  );
}
