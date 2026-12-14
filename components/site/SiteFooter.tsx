import Link from "next/link";
import { siteConfig } from "@/content/site-config";
import { groups, legalLinks, validityLine } from "@/lib/copy/site";
import { pillarCopy } from "@/lib/copy/pillars";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { NightSection, ScanLine } from "./Night";
import { pillarPath } from "@/lib/slugs";

// NIGHT footer (build pack prompt 3): positioning line, four columns, contact from content/site-config.ts
// (empty values render nothing), e-Namad slot, validity line. No newsletter, no pop-ups.

const company = [
  { href: "/darbare", label: "درباره ما" },
  { href: "/natije-mehvar", label: "پرداخت برای نتیجه" },
  { href: "/sanat", label: "صنایع" },
  { href: "/nemoone-kar", label: "نمونه‌کار" },
  { href: "/tamas", label: "تماس" },
  { href: "/rezerv", label: "رزرو تماس" },
];

export function SiteFooter({ month, year }: { month?: string; year?: string }) {
  const columns = [
    { title: "خدمات", links: pillarCopy.map((p) => ({ href: pillarPath(p.slug), label: p.name })) },
    { title: "راه‌حل‌ها", links: groups.map((g) => ({ href: g.href, label: g.label })) },
    { title: "رویان", links: company },
    { title: "قوانین", links: legalLinks },
  ];
  const { phone, email, address, social } = siteConfig;
  const socials = [
    { href: social.bale, label: "بله" },
    { href: social.telegram, label: "تلگرام" },
    { href: social.instagram, label: "اینستاگرام" },
  ].filter((s) => s.href);

  return (
    <NightSection as="footer" aurora={false} data-cta-zone="" className="px-4 pb-10 pt-14 md:px-10" aria-label="پایین صفحه">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <p className="text-3xl font-black">رویان</p>
            <p className="mt-3 max-w-[360px] text-[15px] leading-8 text-white/75">اول تشخیص می‌دهیم کجا مشتری از دست می‌دهید؛ بعد همان را درست می‌کنیم.</p>
            {month && <p className="mt-4 text-[13px] text-[#8fe3dc]">{validityLine(month)}</p>}
            {(phone || email || address) && (
              <address className="mt-6 flex flex-col gap-1 text-[15px] not-italic leading-7 text-white/85">
                {phone && (
                  <a href={`tel:${phone}`} className="w-fit underline-offset-4 hover:underline">
                    <bdi dir="ltr">{toFarsiDigits(phone)}</bdi>
                  </a>
                )}
                {email && (
                  <a href={`mailto:${email}`} className="w-fit underline-offset-4 hover:underline">
                    <bdi dir="ltr">{email}</bdi>
                  </a>
                )}
                {address && <span>{address}</span>}
              </address>
            )}
            {socials.length > 0 && (
              <ul className="mt-4 flex gap-4 text-sm">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} rel="noopener" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {/* e-Namad slot (D-081): renders only when the founders paste the approved badge link. */}
            {siteConfig.enamad && <div className="mt-6" dangerouslySetInnerHTML={{ __html: siteConfig.enamad }} />}
          </div>
          <nav aria-label="پیوندهای پایین صفحه" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="mb-3 text-sm font-bold text-white">{col.title}</p>
                <ul className="flex flex-col">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="inline-flex min-h-10 items-center text-[14px] leading-6 text-white/70 underline-offset-4 hover:text-white hover:underline">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <ScanLine className="mt-12" />
        <p className="mt-5 text-[13px] text-white/55">{year ? `© ${year} رویان. ` : ""}قیمت‌ها به تومان است.</p>
      </div>
    </NightSection>
  );
}
