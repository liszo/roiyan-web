import type { Metadata } from "next";
import { CtaBand, PageHero } from "@/components/site/Night";
import { RuledRow, Section, SectionHeading } from "@/components/site/Section";
import { siteConfig } from "@/content/site-config";
import { founders } from "@/lib/copy/home";

// /darbare — about (skeleton for build pack prompt 9.3). Differentiators: docs/12 §8.2; out of scope: D-013.
export const metadata: Metadata = { title: "درباره ما", description: "رویان: اول تشخیص، بعد پلن با قیمت روشن، بعد نتیجه.", alternates: { canonical: "/darbare" } };

const differentiators = [
  { t: "اول تشخیص، بعد پیشنهاد", d: "پیش از هر خدمتی، نشتی اصلی را پیدا می‌کنیم." },
  { t: "قیمت باز به تومان", d: "قیمت هر خدمت روی سایت است و تا پایان ماه معتبر است." },
  { t: "پرداخت برای نتیجهٔ تأییدشده", d: "هر جا نتیجه شمردنی باشد، بخشی از هزینه فقط بابت نتیجه است." },
  { t: "ابزارهای همین‌جا", d: "پیامک، بله و تلگرام، یکتانت و تپسل، دیوار و ترب، نشان و بلد، زرین‌پال، سپیدار و هلو." },
  { t: "بنیان‌گذاران روی هر پروژه", d: "تشخیص، پیشنهاد و ارتباط با شما به پیمانکار سپرده نمی‌شود." },
];

const notDo = ["سخت‌افزار و شبکه", "پشتیبانی فنی رایانه‌ها", "فیلم‌برداری و تولید ویدیو در محل"];

export default function DarbarePage() {
  return (
    <>
      <PageHero eyebrow="درباره ما" title="رویان پیدا می‌کند کسب‌وکار کجا مشتری، وقت و پول از دست می‌دهد" lead="بعد همان را با سیستم، اتوماسیون، سایت و بازاریابی درست می‌کنیم؛ و هر جا نتیجه شمردنی است، بخشی از هزینه را فقط بابت نتیجه می‌گیریم." />
      <Section index={1} label="تفاوت" id="diff" className="bg-surface">
        <SectionHeading id="diff">پنج چیزی که ما را متفاوت می‌کند</SectionHeading>
        <ol>
          {differentiators.map((x, i) => (
            <RuledRow key={x.t} index={i + 1}>
              <p className="text-lg font-bold leading-8">{x.t}</p>
              <p className="text-base leading-8 text-muted-foreground">{x.d}</p>
            </RuledRow>
          ))}
        </ol>
      </Section>
      <Section index={2} label="بنیان‌گذاران" id="founders" className="border-t border-border bg-surface">
        <SectionHeading id="founders" lead={founders.lead}>
          {founders.title}
        </SectionHeading>
        {siteConfig.founders.map((f) => (
          <p key={f.name} className="text-base leading-8">
            <strong>{f.name}</strong> — {f.role}. {f.bio}
          </p>
        ))}
      </Section>
      <Section index={3} label="کارهایی که نمی‌کنیم" id="not" className="border-t border-border bg-surface">
        <SectionHeading id="not" lead="این کارها را به متخصص دیگری معرفی می‌کنیم.">
          کارهایی که انجام نمی‌دهیم
        </SectionHeading>
        <ul className="flex flex-wrap gap-2">
          {notDo.map((n) => (
            <li key={n} className="rounded-full border border-border bg-bg px-4 py-2 text-[15px]">
              {n}
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand title="با تشخیص شروع کنید" lead="یا یک تماس رزرو کنید تا با یکی از بنیان‌گذاران صحبت کنید." />
    </>
  );
}
