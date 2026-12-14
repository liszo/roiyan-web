import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CtaBand, PageHero } from "@/components/site/Night";
import { Section, SectionHeading } from "@/components/site/Section";
import { industries } from "@/lib/copy/industries";
import { industryPath } from "@/lib/slugs";

export const metadata: Metadata = {
  title: "صنایع",
  description: "سیزده صنعت و نشتی‌های آشنای هرکدام: از کلینیک و سالن تا فروشگاه اینترنتی و تولید.",
  alternates: { canonical: "/sanat" },
};

export default function SanatPage() {
  return (
    <>
      <PageHero eyebrow="صنایع" title="هر صنعت یکی دو نشتی آشنا دارد" lead="صنعت‌تان را انتخاب کنید تا ببینید معمولاً مشتری کجا از دست می‌رود و از کجا شروع می‌کنیم." />
      <Section index={1} label="سیزده صنعت" id="list" className="bg-surface">
        <SectionHeading id="list">صنعت شما کدام است؟</SectionHeading>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((i) => (
            <li key={i.slug}>
              <Link href={industryPath(i.slug)} className="group flex h-full flex-col justify-between gap-4 rounded-[14px] border border-border bg-bg p-5 hover:border-brand/50 hover:bg-brand-tint focus-visible:outline-3 focus-visible:outline-brand">
                <span>
                  <span className="block text-lg font-bold">{i.name}</span>
                  <span className="mt-1 block text-[15px] leading-7 text-muted-foreground">«{i.leak}»</span>
                </span>
                <ArrowLeft aria-hidden className="size-5 text-brand transition-transform group-hover:-translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand title="صنعت‌تان در فهرست نیست؟" lead="تشخیص برای هر کسب‌وکاری کار می‌کند." />
    </>
  );
}
