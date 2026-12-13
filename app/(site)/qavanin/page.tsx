import type { Metadata } from "next";
import { PageHero } from "@/components/site/Night";
import { Section } from "@/components/site/Section";

// /qavanin — legal page. [TODO prompt 9 · LAUNCH BLOCKER] Plain-Persian draft from docs/53 §3–§5, with every
// unverified point kept out of the rendered page and listed in docs/LEGAL_REVIEW.md. Needed for e-Namad/Zarinpal.
export const metadata: Metadata = { title: "قوانین و مقررات", alternates: { canonical: "/qavanin" } };

export default function Page() {
  return (
    <>
      <PageHero eyebrow="قوانین" title="قوانین و مقررات" />
      <Section index={1} label="متن" id="text" className="bg-surface">
        <p className="max-w-[680px] text-base leading-8 text-muted-foreground">متن این صفحه در حال بازبینی است و پیش از راه‌اندازی سایت منتشر می‌شود. اگر پرسشی دارید، یک تماس رزرو کنید.</p>
      </Section>
    </>
  );
}
