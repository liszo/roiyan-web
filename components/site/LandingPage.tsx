import { Suspense } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CtaBand, PageHero, TrustStrip } from "@/components/site/Night";
import { RuledRow, Section, SectionHeading } from "@/components/site/Section";
import { guarantees, validityLine } from "@/lib/copy/site";
import type { Landing } from "@/lib/copy/landings";
import { GroupFamilies } from "./GroupFamilies";

// One landing template, four configs (build pack prompt 7A skeleton). Section order per DESIGN.md §6:
// problem headline → who it's for → what changes → how it works → prices → honest proof → CTA.
// A quiet NIGHT hero (no 3D: the 3D budget belongs to the home page).

export function LandingPage({ l, month }: { l: Landing; month: string }) {
  const start = `/tashkhis?g=${l.group}`;
  return (
    <>
      <PageHero eyebrow={l.eyebrow} title={l.title} lead={l.lead}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="hero" href={start}>
            {l.cta}
          </Button>
          <Button variant="ghost-night" href="/rezerv">
            رزرو تماس
          </Button>
        </div>
        <TrustStrip dark className="mt-4" />
      </PageHero>
      <Section index={1} label="مشکل‌ها" id="pains" className="bg-surface">
        <SectionHeading id="pains">کدام آشناست؟</SectionHeading>
        <ol>
          {l.pains.map((p, i) => (
            <RuledRow key={p} index={i + 1}>
              <p className="text-lg font-bold leading-8">«{p}»</p>
            </RuledRow>
          ))}
        </ol>
      </Section>
      <Section index={2} label="چه عوض می‌شود" id="outcomes" className="border-t border-border bg-surface">
        <SectionHeading id="outcomes">بعد از کار چه چیزی عوض می‌شود</SectionHeading>
        <ul className="grid gap-3 sm:grid-cols-2">
          {l.outcomes.map((o) => (
            <li key={o} className="flex items-start gap-3 rounded-[12px] border border-border bg-bg p-4 text-base leading-8">
              <Check aria-hidden className="mt-1.5 size-4 shrink-0 text-brand" strokeWidth={3} />
              {o}
            </li>
          ))}
        </ul>
      </Section>
      <Section index={3} label="قیمت" id="prices" className="border-t border-border bg-surface">
        <SectionHeading id="prices" lead="قیمت هر خدمت در پلن شما با آنچه شامل می‌شود نوشته شده است.">
          قیمت روشن، پیش از هر تصمیم
        </SectionHeading>
        <p className="inline-flex rounded-full border border-brand px-3 py-1.5 text-sm font-bold text-brand">{validityLine(month)}</p>
        {l.note && <p className="mt-4 max-w-[640px] text-base leading-8 text-muted-foreground">{l.note}</p>}
        <Suspense fallback={null}>
          <GroupFamilies group={l.group} />
        </Suspense>
        {/* [TODO prompt 7] bundles proposed first for this group (docs/10), with prices from the API. */}
      </Section>
      <Section index={4} label="تضمین‌ها" id="guarantees" className="border-t border-border bg-surface">
        <SectionHeading id="guarantees" lead="همین سه تا؛ نتیجه را برایتان تضمین نمی‌کنیم.">
          آنچه تضمین می‌کنیم
        </SectionHeading>
        <ul className="grid gap-3 md:grid-cols-3">
          {guarantees
            .filter((g) => l.results || g.title !== "ماه بدون نتیجه")
            .map((g) => (
              <li key={g.title} className="rounded-[12px] border border-border bg-bg p-5">
                <p className="font-bold">{g.title}</p>
                <p className="mt-2 text-[15px] leading-7 text-muted-foreground">{g.text}</p>
              </li>
            ))}
        </ul>
      </Section>
      <CtaBand title="با تشخیص شروع کنید" lead="چند سؤال کوتاه جواب می‌دهید و پلن اولیه را با قیمت روشن می‌گیرید." href={start} label={l.cta} />
    </>
  );
}
