import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Check } from "lucide-react";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { DataError } from "@/components/site/DataError";
import { Faq } from "@/components/site/Faq";
import { FamilyGrid, familyFromLine } from "@/components/site/FamilyGrid";
import { FamilyIcon } from "@/components/site/FamilyIcon";
import { familyPath } from "@/components/site/menu-data";
import { CtaBand, NightSection, PageHero, ScanLine } from "@/components/site/Night";
import { modelLabel, priceSummary } from "@/components/site/PriceTag";
import { Section, SectionHeading } from "@/components/site/Section";
import { ServiceList } from "@/components/site/ServiceList";
import { getFeatured, getFeaturedOne, getServices, getUnits } from "@/lib/api/client";
import { load } from "@/lib/api/load";
import type { FeaturedServiceDetail } from "@/lib/api/types";
import { pillarByCode, pillarBySlug, pillarCopy, type PillarCopy } from "@/lib/copy/pillars";
import { familyFaq, groupLabel, modelExplain } from "@/lib/copy/services";
import { validityLine } from "@/lib/copy/site";
import { currentMonth } from "@/lib/copy/time";
import { pillarPath, servicePathByPillarCode } from "@/lib/slugs";

// /khadamat/[slug] — ONE address space for the six pillars (slugs in lib/copy/pillars.ts) and the popular
// services (slugs from the API, table featured_services). Slugs are unique across both (API seed check + tests).
// Pillars are prerendered; popular services render on request from the cached catalog.

type Group = "G1" | "G2" | "G3" | "G4";
const asGroup = (g: unknown): Group | undefined => (typeof g === "string" && /^G[1-4]$/.test(g) ? (g as Group) : undefined);

export function generateStaticParams() {
  return pillarCopy.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/khadamat/[slug]">): Promise<Metadata> {
  const p = pillarBySlug((await params).slug);
  if (!p) return {}; // popular services set their <title> in the page (their data comes from the API)
  return { title: `${p.name}: ${p.problem}`, description: p.fix, alternates: { canonical: pillarPath(p.slug) } };
}

export default function KhadamatSlugPage({ params, searchParams }: PageProps<"/khadamat/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-night" />}>
      <Resolve params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Resolve({ params, searchParams }: Pick<PageProps<"/khadamat/[slug]">, "params" | "searchParams">) {
  const { slug } = await params;
  const pillar = pillarBySlug(slug);
  if (pillar) return <PillarView p={pillar} />;
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) notFound();
  const group = asGroup((await searchParams).g);
  return <FamilyView slug={slug} group={group} />;
}

// ─── Pillar ───

async function PillarView({ p }: { p: PillarCopy }) {
  const month = await currentMonth();
  return (
    <>
      <PageHero
        eyebrow={p.name}
        title={p.problem}
        lead={`${p.fix} ${validityLine(month)}`}
        breadcrumbs={<Breadcrumbs dark items={[{ href: "/khadamat", label: "خدمات" }, { href: pillarPath(p.slug), label: p.name }]} />}
      />
      <Suspense fallback={null}>
        <PillarFamilies code={p.code} name={p.name} />
      </Suspense>
      <Section index={2} label="همهٔ خدمت‌ها" id="services" className="border-t border-border bg-surface">
        <SectionHeading id="services">خدمت‌های {p.name}</SectionHeading>
        <Suspense fallback={<div className="h-40 rounded-[12px] border border-border bg-bg" aria-busy="true" />}>
          <PillarServices code={p.code} slug={p.slug} />
        </Suspense>
      </Section>
      <CtaBand title="از تشخیص شروع کنید" lead="پلن شما فقط خدمت‌هایی را دارد که مشکل اصلی‌تان را حل می‌کنند." />
    </>
  );
}

async function PillarFamilies({ code, name }: { code: string; name: string }) {
  await connection();
  const res = await load(`khadamat/${code}/featured`, () => getFeatured());
  if (!res.ok) return null; // the full service list below still shows its own error state
  const list = res.data.filter((f) => f.pillarCode === code);
  if (!list.length) return null;
  return (
    <Section index={1} label="پرطرفدار" id="popular" className="bg-surface">
      <SectionHeading id="popular">خدمات پرطرفدار {name}</SectionHeading>
      <FamilyGrid families={list} className="lg:grid-cols-3" />
    </Section>
  );
}

async function PillarServices({ code, slug }: { code: string; slug: string }) {
  await connection();
  const res = await load(`khadamat/${slug}`, () => Promise.all([getServices(), getUnits()]));
  if (!res.ok) return <DataError what="فهرست خدمت‌ها" reference={res.ref} />;
  return <ServiceList services={res.data[0].filter((s) => s.pillarCode === code)} pillarSlug={slug} units={res.data[1]} />;
}

// ─── Popular service ("service family") ───

async function FamilyView({ slug, group }: { slug: string; group?: Group }) {
  await connection();
  const [res, month, units] = await Promise.all([
    load(`khadamat/${slug}`, () => getFeaturedOne(slug, group)),
    currentMonth(),
    load(`khadamat/${slug}/units`, () => getUnits()),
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
  const f = res.data;
  if (!f) notFound();
  const pillar = pillarByCode(f.pillarCode);
  const models = [...new Set(f.members.map((m) => m.model))].filter((m) => m !== "FREE");
  const faq = familyFaq(month);
  const primary = f.codes[0];
  const wizardHref = `/tashkhis?service=${primary}${group ? `&g=${group}` : ""}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: f.labelFa,
      description: f.outcomeLineFa,
      serviceType: f.labelFa,
      areaServed: { "@type": "Country", name: "Iran" },
      provider: { "@type": "Organization", name: "رویان", url: "https://roiyan.com" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
    },
  ];

  return (
    <>
      <title>{`${f.labelFa} · رویان`}</title>
      <meta name="description" content={`${f.problemFa}؟ ${f.outcomeLineFa}.`} />
      <link rel="canonical" href={familyPath(f.slug)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <NightSection className="px-4 pb-14 pt-24 md:px-10 md:pb-20 md:pt-28">
        <div className="mx-auto max-w-[1120px]">
          <Breadcrumbs
            dark
            items={[
              { href: "/khadamat", label: "خدمات" },
              ...(pillar ? [{ href: pillarPath(pillar.slug), label: pillar.name }] : []),
              { href: familyPath(f.slug), label: f.labelFa },
            ]}
          />
          <p className="mb-4 flex items-center gap-2 text-sm font-medium text-[#8fe3dc]">
            <FamilyIcon name={f.icon} className="size-5" />
            {f.labelFa}
          </p>
          <h1 className="max-w-[820px] text-balance text-[30px] font-extrabold leading-[1.45] md:text-[48px] md:leading-[1.3]">{f.problemFa}</h1>
          <p className="mt-4 max-w-[640px] text-base leading-[1.9] text-white/80 md:text-lg">{f.outcomeLineFa}.</p>
          <p className="mt-6 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-white/20 px-4 py-2 text-[14px]">
            <span className="font-bold tabular-nums">{familyFromLine(f.from)}</span>
            <span className="text-white/70">{validityLine(month)}</span>
          </p>
          <ScanLine className="mt-12" />
        </div>
      </NightSection>

      <Section index={1} label="انتخاب" id="fit" className="bg-surface">
        <SectionHeading id="fit" lead="هر کدام قیمت روشن دارد و می‌گوید شامل چیست. اگر مطمئن نیستید، تشخیص رایگان انتخاب می‌کند.">
          کدام یکی به کار شما می‌آید؟
        </SectionHeading>
        {group && (
          <p className="mb-4 text-[15px] text-muted-foreground">
            نمایش برای «{groupLabel[group]}» ·{" "}
            <Link href={familyPath(f.slug)} className="font-bold text-brand underline-offset-4 hover:underline">
              همهٔ گروه‌ها
            </Link>
          </p>
        )}
        {f.members.length ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {f.members.map((m) => (
              <li key={m.code}>
                <Link
                  href={servicePathByPillarCode(m.pillarCode, m.code)}
                  className="group flex h-full flex-col gap-3 rounded-[12px] border border-border bg-bg p-5 transition-colors hover:border-brand/40 focus-visible:outline-3 focus-visible:outline-brand"
                >
                  {m.code === primary && (
                    <span className="inline-flex w-fit items-center gap-1 rounded-full bg-brand-tint px-3 py-1 text-[13px] font-bold text-brand">
                      <Check aria-hidden className="size-4" /> شروع معمول
                    </span>
                  )}
                  <span className="text-lg font-bold leading-8">{m.nameFa}</span>
                  {m.resultLineFa && <span className="text-[15px] leading-7 text-muted-foreground">{m.resultLineFa}</span>}
                  <span className="text-[14px] text-muted-foreground">برای: {m.groups.map((g) => groupLabel[g] ?? g).join("، ")}</span>
                  <span className="mt-auto flex flex-wrap items-center gap-2 text-[15px] font-bold tabular-nums">
                    <span className="rounded-full border border-border px-2 py-0.5 text-[12px] font-medium text-muted-foreground">{modelLabel[m.model]}</span>
                    {priceSummary(m, units.ok ? units.data : [])}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyForGroup slug={f.slug} />
        )}
      </Section>

      {models.length > 0 && (
        <Section index={2} label="روش کار" id="how" className="border-t border-border bg-surface">
          <SectionHeading id="how">چطور کار می‌کنیم و چطور پرداخت می‌کنید</SectionHeading>
          <ul className="grid gap-3 md:grid-cols-2">
            {models.map((m) => (
              <li key={m} className="rounded-[12px] border border-border p-5">
                <p className="font-bold">{modelExplain[m].title}</p>
                <p className="mt-2 text-[15px] leading-8 text-muted-foreground">{modelExplain[m].text}</p>
              </li>
            ))}
          </ul>
          {models.includes("H") && (
            <p className="mt-4 text-[15px]">
              <Link href="/natije-mehvar" className="font-bold text-brand underline-offset-4 hover:underline">
                قانون‌های پرداخت بابت نتیجه ←
              </Link>
            </p>
          )}
        </Section>
      )}

      <Section index={3} label="پرسش‌ها" id="faq" className="border-t border-border bg-surface">
        <SectionHeading id="faq">پرسش‌های رایج</SectionHeading>
        <Faq items={faq} name={`faq-${f.slug}`} />
      </Section>

      <Suspense fallback={null}>
        <Related current={f} />
      </Suspense>

      <CtaBand title="مطمئن نیستید کدام؟" lead="تشخیص رایگان از روی پاسخ‌های شما، خدمت و قیمت لازم را کنار هم می‌گذارد." href={wizardHref} />
    </>
  );
}

function EmptyForGroup({ slug }: { slug: string }) {
  return (
    <div className="rounded-[12px] border border-border bg-bg p-5">
      <p className="font-bold">این بخش برای گروهی که انتخاب کرده‌اید خدمتی ندارد.</p>
      <p className="mt-2 text-[15px] leading-8 text-muted-foreground">
        <Link href={familyPath(slug)} className="font-bold text-brand underline-offset-4 hover:underline">
          همهٔ خدمت‌های این بخش
        </Link>{" "}
        را ببینید، یا با{" "}
        <Link href="/tashkhis" className="font-bold text-brand underline-offset-4 hover:underline">
          تشخیص رایگان
        </Link>{" "}
        یا{" "}
        <Link href="/rezerv" className="font-bold text-brand underline-offset-4 hover:underline">
          رزرو تماس
        </Link>{" "}
        بفهمید چه لازم دارید.
      </p>
    </div>
  );
}

async function Related({ current }: { current: FeaturedServiceDetail }) {
  const res = await load(`khadamat/${current.slug}/related`, () => getFeatured());
  if (!res.ok) return null;
  const same = res.data.filter((x) => x.slug !== current.slug && x.pillarCode === current.pillarCode);
  const list = (same.length ? same : res.data.filter((x) => x.slug !== current.slug)).slice(0, 3);
  if (!list.length) return null;
  return (
    <Section index={4} label="مرتبط" id="related" className="border-t border-border bg-surface">
      <SectionHeading id="related">خدمت‌های مرتبط</SectionHeading>
      <FamilyGrid families={list} className="lg:grid-cols-3" />
    </Section>
  );
}
