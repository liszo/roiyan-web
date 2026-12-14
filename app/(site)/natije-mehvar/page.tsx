import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Check, X } from "lucide-react";
import { CtaBand, PageHero } from "@/components/site/Night";
import { RuledRow, Section, SectionHeading } from "@/components/site/Section";
import { DataError } from "@/components/site/DataError";
import { getUnits } from "@/lib/api/client";
import { load } from "@/lib/api/load";
import { guarantees, validityLine } from "@/lib/copy/site";
import { currentMonth } from "@/lib/copy/time";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { formatTomanRange } from "@/lib/money";

// /natije-mehvar — what "pay for results" means (file 11 §2–§4, §8). Skeleton for build pack prompt 7B:
// the interactive calculator comes next. Unit prices from the API; U7 is not returned while it is off.

export const metadata: Metadata = {
  title: "پرداخت برای نتیجه",
  description: "هزینهٔ پایهٔ ماهانه، به‌علاوهٔ مبلغی برای هر نتیجهٔ تأییدشده، با سقف ماهانه. کدام کارها نتیجه‌محور می‌شوند و کدام نه.",
  alternates: { canonical: "/natije-mehvar" },
};

const fitTest = [
  "اهرمی که نتیجه را می‌سازد دست ما باشد.",
  "نتیجه در سیستمی شمرده شود که هر دو می‌بینیم: فرم ما، نوبت‌دهی، تأیید شماره با کد، درگاه.",
  "نتیجه قابل اختلاف نباشد: شماره تأییدشده، زمان‌دار، تکراری نباشد.",
  "نتیجه ظرف چند هفته برسد، نه چند فصل.",
];

const notPerResult = [
  { what: "رتبه در گوگل (سئو)", why: "ماه‌ها طول می‌کشد و دست گوگل است." },
  { what: "سایت و برند", why: "واحد نتیجهٔ شمردنی ندارد." },
  { what: "سیستم‌سازی", why: "به‌کارگیری آن دست کارکنان شماست." },
  { what: "سهمی از فروش شما", why: "فروشی که تلفنی یا حضوری بسته می‌شود، با ابزار ما شمرده نمی‌شود." },
];

const rules = [
  "حداقل مدت قرارداد سه ماه است.",
  "ابزار شمارش ما لازم است؛ بدون آن، قیمت نتیجه‌محور نداریم.",
  "هزینهٔ پایه اول هر ماه؛ مبلغ نتیجه‌ها از اعتبار پیش‌پرداخت کم می‌شود.",
  "به هر نتیجه تا ۷۲ ساعت می‌توانید اعتراض کنید؛ بعد از آن شمرده می‌شود.",
  "مبلغ نتیجه‌ها در هر ماه حداکثر سه برابر هزینهٔ پایه است.",
  "هزینهٔ تبلیغات، پیامک و خط تلفن را مستقیم به ارائه‌دهنده می‌پردازید.",
  "پیش از شروع، می‌نویسیم «یک نتیجهٔ معتبر» دقیقاً یعنی چه.",
  "در قطعی اینترنت، هدف‌ها و صورت‌حساب نتیجه متوقف می‌شود.",
  "پیش از هر قرارداد نتیجه‌محور، تشخیص کامل انجام می‌شود تا عدد پایه روشن باشد.",
];

export default async function NatijeMehvarPage() {
  const month = await currentMonth();
  return (
    <>
      <PageHero
        eyebrow="پرداخت برای نتیجه"
        title="هزینهٔ پایه کار ما را پوشش می‌دهد؛ بقیه فقط بابت نتیجه"
        lead="هر جا نتیجه شمردنی باشد، بخشی از هزینه را فقط بابت نتیجهٔ تأییدشده می‌پردازید. ماهی که هیچ نتیجه‌ای ثبت نشود، فقط پایه را می‌پردازید."
      />
      <Section index={1} label="آزمون چهارشرطی" id="fit" className="bg-surface">
        <SectionHeading id="fit" lead="یک خدمت فقط وقتی نتیجه‌محور می‌شود که هر چهار جواب «بله» باشد.">
          کدام نتیجه‌ها را می‌شود جدا پرداخت کرد؟
        </SectionHeading>
        <ol>
          {fitTest.map((t, i) => (
            <RuledRow key={t} index={i + 1}>
              <p className="flex items-start gap-2 text-base leading-8">
                <Check aria-hidden className="mt-2 size-4 shrink-0 text-brand" strokeWidth={3} /> {t}
              </p>
            </RuledRow>
          ))}
        </ol>
        <h3 className="mt-10 text-lg font-bold">این‌ها را بابت نتیجه نمی‌فروشیم</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {notPerResult.map((n) => (
            <li key={n.what} className="flex gap-3 rounded-[12px] border border-border bg-bg p-4">
              <X aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" />
              <span>
                <span className="block font-bold">{n.what}</span>
                <span className="block text-[15px] leading-7 text-muted-foreground">{n.why}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section index={2} label="واحدهای نتیجه" id="units" className="border-t border-border bg-surface">
        <SectionHeading id="units" lead={`عددها نقطهٔ شروع است و در تشخیص دقیق می‌شود. ${validityLine(month)}`}>
          نتیجه‌هایی که می‌شماریم
        </SectionHeading>
        <Suspense fallback={<div className="h-40 rounded-[12px] border border-border bg-bg" aria-busy="true" />}>
          <Units />
        </Suspense>
      </Section>
      <Section index={3} label="قاعده‌ها" id="rules" className="border-t border-border bg-surface">
        <SectionHeading id="rules">قاعده‌هایی که در هر قرارداد نتیجه‌محور هست</SectionHeading>
        <ol className="md:columns-2 md:gap-10">
          {rules.map((r, i) => (
            <RuledRow key={r} index={i + 1}>
              <p className="text-base leading-8">{r}</p>
            </RuledRow>
          ))}
        </ol>
      </Section>
      <Section index={4} label="تضمین‌ها" id="guarantees" className="border-t border-border bg-surface">
        <SectionHeading id="guarantees" lead="نتیجه را تضمین نمی‌کنیم؛ این سه را تضمین می‌کنیم.">
          سه تضمین
        </SectionHeading>
        <ul className="grid gap-3 md:grid-cols-3">
          {guarantees.map((g) => (
            <li key={g.title} className="rounded-[12px] border border-border bg-bg p-5">
              <p className="font-bold">{g.title}</p>
              <p className="mt-2 text-[15px] leading-7 text-muted-foreground">{g.text}</p>
            </li>
          ))}
        </ul>
        {/* [TODO prompt 7B] pay-for-results calculator (NIGHT) with the clinic preset from file 11 §3. */}
      </Section>
      <CtaBand title="اول عدد پایه، بعد نتیجه" lead="تشخیص رایگان نشان می‌دهد کدام بخش شما نتیجهٔ شمردنی دارد." />
    </>
  );
}

async function Units() {
  await connection();
  const res = await load("natije-mehvar/units", () => getUnits());
  if (!res.ok) return <DataError what="واحدهای نتیجه" reference={res.ref} />;
  const units = res.data;
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {units.map((u) => {
        const fee =
          u.feeKind === "percent"
            ? `${toFarsiDigits(u.feeMin === u.feeMax ? u.feeMin : `${u.feeMin} تا ${u.feeMax}`)}٪ مبلغ سفارش`
            : formatTomanRange(u.feeMin, u.feeMax);
        return (
          <li key={u.code} className="rounded-[12px] border border-border bg-bg p-5">
            <p className="text-lg font-bold">{u.nameFa}</p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[15px] leading-7">
              <dt className="text-muted-foreground">پایهٔ ماهانه</dt>
              <dd className="tabular-nums">{formatTomanRange(u.baseMin, u.baseMax)}</dd>
              <dt className="text-muted-foreground">هر نتیجه</dt>
              <dd className="tabular-nums">{fee}</dd>
              <dt className="text-muted-foreground">سقف ماهانه</dt>
              <dd>{toFarsiDigits(u.capMultiplier)} برابر پایه</dd>
            </dl>
          </li>
        );
      })}
    </ul>
  );
}
