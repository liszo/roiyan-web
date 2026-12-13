import type { Metadata } from "next";
import { CtaBand, PageHero } from "@/components/site/Night";
import { RuledRow, Section, SectionHeading } from "@/components/site/Section";
import { measure } from "@/lib/copy/home";

// /nemoone-kar — cases. There are no published cases yet: an honest empty state, never a sample case
// (CLAUDE.md rule 9, file 32 §13). Case cards render only when the API returns permissioned cases.

export const metadata: Metadata = { title: "نمونه‌کار", description: "فقط کار واقعی ایرانی، با عدد واقعی و اجازهٔ کتبی.", alternates: { canonical: "/nemoone-kar" } };

const willContain = ["صنعت و اندازهٔ کسب‌وکار", "عدد پایه پیش از شروع", "خدمت‌هایی که انجام شد", "عدد بعد از کار، با بازهٔ زمانی", "اجازهٔ کتبی، با نام یا ناشناس"];

export default function NemooneKarPage() {
  return (
    <>
      <PageHero eyebrow="نمونه‌کار" title="هنوز نمونه‌کار منتشرشده نداریم" lead="فقط کار واقعی ایرانی را با عدد واقعی و اجازهٔ کتبی منتشر می‌کنیم. نمونهٔ ساختگی نمی‌گذاریم." />
      <Section index={1} label="هر نمونه‌کار" id="contains" className="bg-surface">
        <SectionHeading id="contains">هر نمونه‌کار این‌ها را دارد</SectionHeading>
        <ol>
          {willContain.map((w, i) => (
            <RuledRow key={w} index={i + 1}>
              <p className="text-base leading-8">{w}</p>
            </RuledRow>
          ))}
        </ol>
        <p className="mt-8 max-w-[680px] rounded-[12px] border border-border bg-bg p-5 text-base leading-8">{measure.pilot}</p>
      </Section>
      <CtaBand title="شاید نمونه‌کار اول شما باشید" lead="با تشخیص رایگان شروع کنید." />
    </>
  );
}
