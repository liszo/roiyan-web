import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { HeroStage } from "@/components/effects/hero/HeroStage";
import { PillarGrid } from "@/components/home/PillarGrid";
import { PlanPreview } from "@/components/home/PlanPreview";
import { ScrollStory } from "@/components/home/ScrollStory";
import { Faq } from "@/components/site/Faq";
import { CtaBand, NightSection, ScanLine, TrustStrip } from "@/components/site/Night";
import { RuledRow, Section, SectionHeading } from "@/components/site/Section";
import { siteConfig } from "@/content/site-config";
import { faq, finalCta, founders, groupsSection, hero, how, industriesSection, leakMirror, measure, pillarsSection, results, ruleFigures, samplePlan } from "@/lib/copy/home";
import { industries } from "@/lib/copy/industries";
import { pillarCopy } from "@/lib/copy/pillars";
import { groups, guarantees, validityLine } from "@/lib/copy/site";
import { currentMonth } from "@/lib/copy/time";
import { industryPath, pillarPath } from "@/lib/slugs";

// Home (build pack prompt 4, DESIGN.md §12 hybrid): NIGHT hero with the 3D leaky-funnel scan, then PAPER
// sections in the Ledger style, one NIGHT band for pay-for-results, and the closing NIGHT CTA band.
// No proof numbers or case studies until real, permissioned results exist (CLAUDE.md rule 9).

export const metadata: Metadata = {
  title: { absolute: "رویان | تشخیص و رشد کسب‌وکار" },
  description: hero.lead,
  alternates: { canonical: "/" },
};

const START = "/tashkhis";

export default async function Home() {
  const month = await currentMonth();
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      {/* 01 · HERO (NIGHT) — text on the right (start), the scene on the left (end) */}
      <NightSection className="px-4 pb-10 pt-24 md:px-10 md:pb-16 md:pt-28" aria-labelledby="hero-title">
        <div className="mx-auto grid max-w-[1200px] items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[13px] text-[#bff3ee]">
              <span aria-hidden className="size-1.5 rounded-full bg-[#8fe3dc] shadow-[0_0_8px_2px_#8fe3dc80]" />
              {hero.eyebrow}
            </p>
            <h1 id="hero-title" className="text-balance text-[clamp(1.9rem,6.2vw,3.6rem)] font-extrabold leading-[1.35]">
              {hero.title}
            </h1>
            <p className="mt-5 max-w-[560px] text-base leading-[1.95] text-white/80 md:text-lg">{hero.lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button variant="hero" href={`${START}?g=G1`}>
                {hero.g1}
              </Button>
              <Button variant="ghost-night" href={`${START}?g=G2`}>
                {hero.g2}
              </Button>
            </div>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
              <Link href={`${START}?g=G4`} className="inline-flex min-h-11 items-center text-white/85 underline decoration-white/30 underline-offset-8 hover:text-white hover:decoration-white">
                {hero.g4}
              </Link>
              <Link href={`${START}?g=G3`} className="inline-flex min-h-11 items-center text-white/85 underline decoration-white/30 underline-offset-8 hover:text-white hover:decoration-white">
                {hero.g3}
              </Link>
            </p>
            <TrustStrip dark className="mt-3" />
          </div>
          <HeroStage posterSrc="/hero-poster.webp" className="mx-auto max-w-[520px] lg:max-w-none" />
        </div>
      </NightSection>

      {/* 02 · LEAK MIRROR (PAPER) */}
      <Section index={2} label="نشتی‌ها" id="leaks" className="bg-surface">
        <SectionHeading id="leaks" lead={leakMirror.lead}>
          {leakMirror.title}
        </SectionHeading>
        <ul className="flex flex-wrap gap-2.5">
          {leakMirror.items.map((item) => (
            <li key={item.text}>
              <Link
                href={pillarPath(item.pillar)}
                className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-border bg-bg px-5 text-[17px] font-medium transition-[border-color,background-color,transform] duration-200 hover:border-brand hover:bg-brand-tint focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand active:scale-[0.98]"
              >
                «{item.text}»
                <ArrowLeft aria-hidden className="size-4 text-brand transition-transform group-hover:-translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* 03 · HOW IT WORKS — scroll story */}
      <Section index={3} label="روش کار" id="how" className="border-t border-border bg-surface">
        <SectionHeading id="how" lead={how.lead}>
          {how.title}
        </SectionHeading>
        <ScrollStory steps={how.steps} />
      </Section>

      {/* 04 · SIX PILLARS */}
      <Section index={4} label="شش ستون" id="pillars" className="border-t border-border bg-bg">
        <SectionHeading id="pillars" lead={pillarsSection.lead}>
          {pillarsSection.title}
        </SectionHeading>
        <PillarGrid pillars={pillarCopy} />
      </Section>

      {/* 05 · LIVE SAMPLE PLAN */}
      <Section index={5} label="پلن با قیمت" id="plan" className="border-t border-border bg-surface">
        <SectionHeading id="plan" lead={samplePlan.lead}>
          {samplePlan.title}
        </SectionHeading>
        <p className="-mt-4 mb-6 inline-flex items-center rounded-full border border-brand px-3 py-1.5 text-sm font-bold text-brand">{validityLine(month)}</p>
        <PlanPreview plan={samplePlan} />
      </Section>

      {/* 06 · PAY FOR RESULTS (NIGHT) */}
      <NightSection className="px-4 py-14 md:px-10 md:py-20" aria-labelledby="results-title">
        <div className="mx-auto max-w-[1120px]">
          <p className="mb-4 flex items-center gap-3 border-t-2 border-white/80 pt-3 text-sm font-medium text-white/80 md:max-w-[200px]">
            <span className="tabular-nums">۰۶</span>
            <span>پرداخت برای نتیجه</span>
          </p>
          <h2 id="results-title" className="max-w-[760px] text-balance text-[26px] font-bold leading-[1.6] md:text-[36px]">
            {results.title}
          </h2>
          <p className="mt-3 max-w-[640px] text-base leading-[1.9] text-white/80">{results.lead}</p>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
            <ResultsExample />
            <dl className="grid grid-cols-3 self-start border-y border-white/20">
              {ruleFigures.map((rule) => (
                <div key={rule.label} className="flex flex-col border-s border-white/20 px-3 py-5 first:border-s-0 md:px-5">
                  <dd className="text-4xl font-black leading-none md:text-5xl">
                    {rule.figure}
                    <span className="ms-1 text-sm font-medium text-white/75">{rule.unit}</span>
                  </dd>
                  <dt className="order-last mt-2 text-[13px] leading-6 text-white/80">{rule.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <h3 className="mt-14 text-lg font-bold">سه تضمینی که داریم — و نه بیشتر</h3>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {guarantees.map((g) => (
              <li key={g.title} className="rounded-[14px] border border-white/15 bg-white/[0.04] p-5 supports-[backdrop-filter]:backdrop-blur-sm">
                <p className="text-base font-bold">{g.title}</p>
                <p className="mt-2 text-[15px] leading-7 text-white/75">{g.text}</p>
              </li>
            ))}
          </ul>
          <Button variant="ghost-night" href="/natije-mehvar" className="mt-8">
            {results.more}
          </Button>
        </div>
      </NightSection>

      {/* 07 · WHO IT'S FOR */}
      <Section index={7} label="برای چه کسی" id="groups" className="bg-surface">
        <SectionHeading id="groups" lead={groupsSection.lead}>
          {groupsSection.title}
        </SectionHeading>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map((g) => (
            <li key={g.code}>
              <Link
                href={g.href}
                className="group flex h-full flex-col justify-between gap-6 rounded-[14px] border border-border bg-bg p-5 transition-colors hover:border-brand/50 hover:bg-brand-tint focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span>
                  <span className="block text-lg font-bold">{g.label}</span>
                  <span className="mt-1 block text-[15px] leading-7 text-muted-foreground">{g.line}</span>
                </span>
                <ArrowLeft aria-hidden className="size-5 text-brand transition-transform group-hover:-translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* 08 · INDUSTRIES — horizontal row, starts at the right */}
      <Section index={8} label="صنایع" id="industries" className="border-t border-border bg-surface">
        <SectionHeading id="industries" lead={industriesSection.lead}>
          {industriesSection.title}
        </SectionHeading>
        <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:thin] md:mx-0 md:px-0">
          {industries.map((ind) => (
            <li key={ind.slug} className="w-[220px] shrink-0 snap-start">
              <Link
                href={industryPath(ind.slug)}
                className="flex h-full flex-col gap-3 rounded-[14px] border border-border bg-bg p-4 transition-colors hover:border-brand/50 hover:bg-brand-tint focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span className="text-base font-bold">{ind.name}</span>
                <span className="text-[14px] leading-7 text-muted-foreground">«{ind.leak}»</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* 09 · HOW WE MEASURE + FOUNDERS */}
      <Section index={9} label="سنجش" id="measure" className="border-t border-border bg-surface">
        <SectionHeading id="measure" lead={measure.lead}>
          {measure.title}
        </SectionHeading>
        <ol className="grid gap-3 md:grid-cols-3">
          {measure.steps.map((s, i) => (
            <li key={s.title} className="rounded-[14px] border border-border bg-bg p-5">
              <p className="text-3xl font-black text-brand">{["۱", "۲", "۳"][i]}</p>
              <p className="mt-3 text-lg font-bold">{s.title}</p>
              <p className="mt-1 text-[15px] leading-7 text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
        <ScanLine tone="paper" className="my-10" />
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="text-xl font-bold">{founders.title}</h3>
            <p className="mt-2 text-base leading-[1.9] text-muted-foreground">{founders.lead}</p>
            {siteConfig.founders.length > 0 && (
              <ul className="mt-5 flex flex-col gap-3">
                {siteConfig.founders.map((f) => (
                  <li key={f.name}>
                    <p className="font-bold">{f.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {f.role} — {f.bio}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <Button variant="ghost" href="/rezerv" className="mt-6">
              رزرو تماس با بنیان‌گذاران
            </Button>
          </div>
          <ol>
            <RuledRow index={1}>
              <p className="text-base leading-[1.85]">{measure.cases}</p>
            </RuledRow>
            <RuledRow index={2}>
              <p className="text-base leading-[1.85]">{measure.pilot}</p>
            </RuledRow>
          </ol>
        </div>
      </Section>

      {/* 10 · FAQ */}
      <Section index={10} label="پرسش‌ها" id="faq" className="border-t border-border bg-surface">
        <SectionHeading id="faq" lead={faq.lead}>
          {faq.title}
        </SectionHeading>
        <Faq items={faq.items} />
        <p className="mt-6 text-[15px]">
          پرسش دیگری دارید؟ <TextLink href="/rezerv" inline>رزرو تماس</TextLink>
        </p>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      </Section>

      {/* 11 · CLOSING CTA (NIGHT, scan line, one action) */}
      <CtaBand title={finalCta.title} lead={finalCta.lead} />
    </>
  );
}

function ResultsExample() {
  const e = results.example;
  // Bar widths from the example's own numbers (base 10, results 12, cap 30).
  const results12 = e.perLead * e.leads;
  const pct = (v: number) => `${(v / e.cap) * 100}%`;
  return (
    <figure className="rounded-[16px] border border-white/15 bg-white/[0.04] p-5">
      <figcaption className="flex items-center justify-between gap-2">
        <span className="rounded-full border border-white/25 px-2.5 text-xs font-bold leading-6 text-white/85">{e.tag}</span>
        <span className="text-sm text-white/70">{e.title}</span>
      </figcaption>
      <div className="mt-5" aria-hidden>
        <div className="relative h-8 overflow-hidden rounded-full bg-white/10">
          <span className="absolute inset-y-0 start-0 rounded-full bg-[#5fd6cc]" style={{ width: pct(e.base) }} />
          <span className="absolute inset-y-0 rounded-full bg-[#5fd6cc]/45" style={{ insetInlineStart: pct(e.base), width: pct(results12) }} />
          <span className="absolute inset-y-0 end-0 w-px bg-action" />
        </div>
        <div className="mt-1.5 flex justify-between text-[12px] text-white/70">
          <span>پایه</span>
          <span>سقف</span>
        </div>
      </div>
      <ul className="mt-4 flex flex-col gap-1 text-[15px] leading-7 text-white/85">
        {e.lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <p className="mt-3 border-t border-white/15 pt-3 text-[15px] leading-7 text-[#bff3ee]">{e.zero}</p>
    </figure>
  );
}
