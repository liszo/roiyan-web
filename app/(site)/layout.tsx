import { Analytics } from "@/components/site/Analytics";
import { Suspense } from "react";
import { Navbar, NavbarStatic } from "@/components/site/Navbar";
import { loadMenu } from "@/components/site/menu-loader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { StickyCta } from "@/components/site/StickyCta";
import { siteConfig } from "@/content/site-config";
import { currentMonth, currentYear } from "@/lib/copy/time";

// Marketing pages (build pack prompt 3): navbar over the NIGHT hero, NIGHT footer, one mobile sticky CTA.
// The wizard, plan and booking live in (flow) with their own focused layouts — no navbar, no page effects.

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [month, year] = await Promise.all([currentMonth(), currentYear()]);
  return (
    <>
      <Suspense fallback={<NavbarStatic phone={siteConfig.phone || undefined} />}>
        <Navbar phone={siteConfig.phone || undefined} menu={loadMenu()} />
      </Suspense>
      {/* The navbar is 64 px and sits over the page's NIGHT hero. */}
      <main id="main" className="-mt-16 flex-1">
        {children}
      </main>
      <SiteFooter month={month} year={year} />
      <StickyCta />
      <Analytics />
    </>
  );
}
