import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/Night";
import { Section, SectionHeading } from "@/components/site/Section";
import { hasContact, siteConfig } from "@/content/site-config";
import { responsePromise } from "@/lib/copy/site";
import { toFarsiDigits } from "@/lib/farsiNumerals";

// /tamas — contact (skeleton for build pack prompt 9.2). Every value comes from content/site-config.ts;
// empty values render nothing. No contact form posting to third parties.
export const metadata: Metadata = { title: "تماس", description: "رزرو تماس با بنیان‌گذاران رویان.", alternates: { canonical: "/tamas" } };

export default function TamasPage() {
  const { phone, sms, email, address, hours, social } = siteConfig;
  const socials = [
    { href: social.bale, label: "بله" },
    { href: social.telegram, label: "تلگرام" },
    { href: social.instagram, label: "اینستاگرام" },
  ].filter((s) => s.href);
  return (
    <>
      <PageHero eyebrow="تماس" title="سریع‌ترین راه: یک تماس رزرو کنید" lead={responsePromise}>
        <Button variant="hero" href="/rezerv">
          رزرو تماس
        </Button>
      </PageHero>
      <Section index={1} label="راه‌های تماس" id="ways" className="bg-surface">
        <SectionHeading id="ways" lead={`روزهای کاری: ${hours}.`}>
          راه‌های دیگر
        </SectionHeading>
        {hasContact() || socials.length ? (
          <dl className="grid max-w-[560px] grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-base leading-8">
            {phone && (
              <>
                <dt className="text-muted-foreground">تلفن</dt>
                <dd>
                  <a href={`tel:${phone}`} className="font-bold text-brand underline-offset-4 hover:underline">
                    <bdi dir="ltr">{toFarsiDigits(phone)}</bdi>
                  </a>
                </dd>
              </>
            )}
            {sms && (
              <>
                <dt className="text-muted-foreground">پیامک</dt>
                <dd>
                  <a href={`sms:${sms}`} className="text-brand underline-offset-4 hover:underline">
                    <bdi dir="ltr">{toFarsiDigits(sms)}</bdi>
                  </a>
                  <span className="block text-sm text-muted-foreground">اگر اینترنت قطع بود، پیامک بزنید.</span>
                </dd>
              </>
            )}
            {email && (
              <>
                <dt className="text-muted-foreground">ایمیل</dt>
                <dd>
                  <a href={`mailto:${email}`} className="text-brand underline-offset-4 hover:underline">
                    <bdi dir="ltr">{email}</bdi>
                  </a>
                </dd>
              </>
            )}
            {address && (
              <>
                <dt className="text-muted-foreground">نشانی</dt>
                <dd>{address}</dd>
              </>
            )}
            {socials.map((s) => (
              <span key={s.label} className="contents">
                <dt className="text-muted-foreground">{s.label}</dt>
                <dd>
                  <a href={s.href} rel="noopener" className="text-brand underline-offset-4 hover:underline">
                    {s.label}
                  </a>
                </dd>
              </span>
            ))}
          </dl>
        ) : (
          <p className="text-base leading-8 text-muted-foreground">برای گفت‌وگو، یک زمان تماس رزرو کنید.</p>
        )}
      </Section>
    </>
  );
}
