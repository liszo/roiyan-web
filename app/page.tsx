import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { Faq } from "@/components/site/Faq";
import { RuledRow, Section, SectionHeading } from "@/components/site/Section";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { StickyBar } from "@/components/site/StickyBar";
import { ScoreCard } from "@/components/score/ScoreCard";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { cta, currentMonth, faq, finalCta, founders, hero, how, priceSection, problems, results, ruleFigures, sampleDiagnosis } from "@/lib/copy/home";

// Home (DESIGN.md §6 + §12 Ledger; copy: content/home.md). Section order from the deck:
// hero → how it works → six problems → pay for results → open prices → founders → FAQ → closing CTA.
// No proof numbers or case studies until real, permissioned results exist (CLAUDE.md rule 9).

export const metadata: Metadata = {
  title: "رویان | تشخیص و رشد کسب‌وکار",
  description: hero.lead,
};

const START = "/tashkhis";

export default async function Home() {
  const month = await currentMonth();
  const prices = priceSection(month);

  return (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      <SiteHeader
        action={
          <Button variant="ghost" size="sm" href={START} arrow={false}>
            {cta.start}
          </Button>
        }
      />

      <main className="flex-1 pb-24 md:pb-0">
        {/* 01 · Hero: the promise, two buttons for the two buyers, a sample diagnosis as the visual. */}
        <section className="px-4 pb-12 pt-10 md:px-10 md:pb-[72px] md:pt-16" aria-labelledby="hero-title">
          <div className="mx-auto grid max-w-[1120px] items-start gap-10 md:grid-cols-[1.1fr_1fr] md:gap-14">
            <div>
              <p className="mb-5 flex items-center gap-3 border-t-2 border-brand pt-3 text-sm font-medium text-brand md:max-w-[200px]">
                <span className="tabular-nums">۰۱</span>
                <span>تشخیص رایگان</span>
              </p>
              <h1 id="hero-title" className="text-[28px] font-bold leading-[1.65] md:text-[40px] md:leading-[1.6]">
                {hero.title}
              </h1>
              <p className="mt-4 max-w-[560px] text-base leading-[1.9] text-muted-foreground md:text-lg">{hero.lead}</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button variant="action" href={`${START}?g=G1`}>
                  {hero.primary}
                </Button>
                <Button variant="ghost" href={`${START}?g=G2`}>
                  {hero.secondary}
                </Button>
              </div>
              <p className="mt-4 text-[15px] leading-7 text-ink">
                راه‌اندازی می‌کنید یا برای خودتان کار می‌کنید؟{" "}
                <TextLink href={START} inline>
                  {cta.start}
                </TextLink>
              </p>
              <p className="mt-1 text-sm leading-7 text-muted-foreground">{hero.note}</p>
            </div>
            <ScoreCard
              label="امتیاز سلامت کسب‌وکار"
              value={sampleDiagnosis.score}
              scale="از ۱۰۰"
              pillars={[...sampleDiagnosis.pillars]}
              weakestCode={sampleDiagnosis.weakest}
              sample={{ tag: sampleDiagnosis.label, business: sampleDiagnosis.business }}
              footer={
                <>
                  <strong>نشتی:</strong> {sampleDiagnosis.leak}
                  <br />
                  <strong className="text-brand">در پلن:</strong> {sampleDiagnosis.fix}
                </>
              }
            />
          </div>
        </section>

        {/* 02 · How it works */}
        <Section index={2} label="روش کار" id="how" className="border-t border-border">
          <SectionHeading id="how" lead={how.lead}>
            {how.title}
          </SectionHeading>
          <ol>
            {how.steps.map((step, i) => (
              <li key={step.title} className="grid gap-1 border-t border-border py-5 md:grid-cols-[180px_1fr] md:gap-6">
                <h3 className="flex items-baseline gap-3 text-lg font-bold leading-8">
                  <span className="text-3xl font-black leading-none text-brand">{toFarsiDigits(i + 1)}</span>
                  {step.title}
                </h3>
                <p className="text-base leading-[1.85] text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
          <Button variant="ghost" href={START} className="mt-6">
            {cta.start}
          </Button>
        </Section>

        {/* 03 · Six problems as a two-column ledger */}
        <Section index={3} label="شش مشکل" id="problems" className="border-t border-border">
          <SectionHeading id="problems" lead={problems.lead}>
            {problems.title}
          </SectionHeading>
          <div role="table" aria-label="مشکل‌ها و کاری که می‌کنیم">
            <div role="row" className="hidden grid-cols-[1fr_1.3fr] gap-6 border-b-2 border-ink/80 pb-2 text-sm font-medium text-muted-foreground md:grid">
              <span role="columnheader">مشکل</span>
              <span role="columnheader">کاری که می‌کنیم</span>
            </div>
            {problems.items.map((item) => (
              <div role="row" key={item.problem} className="grid gap-1 border-b border-border py-4 md:grid-cols-[1fr_1.3fr] md:gap-6">
                <span role="cell" className="text-base font-bold leading-8">
                  {item.problem}
                </span>
                <span role="cell" className="text-base leading-[1.85] text-muted-foreground">
                  {item.fix}
                </span>
              </div>
            ))}
          </div>
          <Button variant="ghost" href={START} className="mt-6">
            {cta.start}
          </Button>
        </Section>

        {/* 04 · Pay for results — the one dark band (rule 7) */}
        <Section index={4} label="پرداخت برای نتیجه" id="results" dark>
          <SectionHeading id="results" lead={results.lead} dark>
            {results.title}
          </SectionHeading>
          <dl className="mb-10 grid grid-cols-3 border-y border-white/20">
            {ruleFigures.map((rule) => (
              <div key={rule.label} className="flex flex-col border-s border-white/20 px-3 py-5 first:border-s-0 md:px-6">
                <dd className="text-4xl font-black leading-none md:text-5xl">
                  {rule.figure}
                  <span className="ms-1 text-sm font-medium text-white/75 md:text-base">{rule.unit}</span>
                </dd>
                <dt className="order-last mt-2 text-[13px] leading-6 text-white/80 md:text-sm">{rule.label}</dt>
              </div>
            ))}
          </dl>
          <div className="grid gap-8 md:grid-cols-2">
            {[
              { title: results.countingTitle, items: results.counting },
              { title: results.paymentTitle, items: results.payment },
            ].map((group) => (
              <div key={group.title}>
                <h3 className="mb-2 text-lg font-bold leading-8">{group.title}</h3>
                <ol>
                  {group.items.map((rule, i) => (
                    <RuledRow key={rule.title} index={i + 1} dark>
                      <p className="text-[15px] leading-[1.85] text-white/85">
                        <strong className="font-bold text-white">{rule.title}</strong> {rule.text}
                      </p>
                    </RuledRow>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <Button variant="ghost-night" href={START} className="mt-8">
            {cta.start}
          </Button>
        </Section>

        {/* 05 · Open prices, valid until the end of the month */}
        <Section index={5} label="قیمت باز" id="prices">
          <SectionHeading id="prices" lead={prices.lead}>
            {prices.title}
          </SectionHeading>
          <p className="mb-2 inline-flex items-center rounded-full border border-brand px-3 py-1.5 text-sm font-bold text-brand">معتبر تا پایان {month}</p>
          <ol>
            {prices.notes.map((note, i) => (
              <RuledRow key={note} index={i + 1}>
                <p className="text-base leading-[1.85] text-muted-foreground">{note}</p>
              </RuledRow>
            ))}
          </ol>
          {/* [TODO] a price-list page (deck §5); until then the wizard shows real prices for the visitor. */}
          <Button variant="ghost" href={START} className="mt-6">
            {cta.start}
          </Button>
        </Section>

        {/* 06 · Founders — names and photos only after approval (deck §6 TODO) */}
        <Section index={6} label="بنیان‌گذاران" id="founders" className="border-t border-border">
          <SectionHeading id="founders" lead={founders.lead}>
            {founders.title}
          </SectionHeading>
          <Button variant="ghost" href="/rezerv">
            {cta.book}
          </Button>
        </Section>

        {/* 07 · FAQ */}
        <Section index={7} label="پرسش‌ها" id="faq" className="border-t border-border">
          <SectionHeading id="faq" lead={faq.lead}>
            {faq.title}
          </SectionHeading>
          <Faq items={faq.items} />
          <Button variant="ghost" href="/rezerv" className="mt-6">
            {cta.book}
          </Button>
        </Section>

        {/* 08 · Closing CTA */}
        <section className="bg-brand-dark px-4 py-14 text-white md:px-10 md:py-20" aria-labelledby="final-title">
          <div className="mx-auto flex max-w-[1120px] flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[560px]">
              <h2 id="final-title" className="text-[26px] font-bold leading-[1.65] md:text-[36px]">
                {finalCta.title}
              </h2>
              <p className="mt-2 text-base leading-[1.85] text-white/80">{finalCta.lead}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button variant="hero" href={START}>
                {cta.start}
              </Button>
              <Button variant="ghost-night" href="/rezerv">
                {cta.book}
              </Button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      <StickyBar afterHero>
        <Button variant="action" block href={START}>
          {cta.start}
        </Button>
      </StickyBar>
    </div>
  );
}
