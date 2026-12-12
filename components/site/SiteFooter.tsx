import Link from "next/link";

// Footer (kit #08). Only routes that exist are linked. [TODO] legal pages (/qavanin, /harim, /bazgasht),
// /darbare, /tamas, phone, email, address and the e-Namad slot are added with those pages (guide 24 step 1, row 8).

const links = [
  { href: "/tashkhis", label: "شروع تشخیص رایگان" },
  { href: "/rezerv", label: "رزرو تماس" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-ink/80 bg-surface px-4 py-10 md:px-10">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-[420px]">
          <p className="text-xl font-bold text-brand">رویان</p>
          <p className="mt-1 text-sm leading-7 text-muted-foreground">اول تشخیص، بعد پلن با قیمت روشن، بعد نتیجه.</p>
        </div>
        <nav aria-label="پیوندهای پایین صفحه">
          <ul className="flex flex-col gap-1 sm:flex-row sm:gap-6">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-11 items-center text-[15px] text-ink underline-offset-8 hover:text-brand hover:underline focus-visible:outline-3 focus-visible:outline-brand">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
