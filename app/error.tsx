"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/content/site-config";
import { toFarsiDigits } from "@/lib/farsiNumerals";

// Shown when a whole page can't be prepared (usually: roiyan-api didn't answer). Never technical
// details, never a dead end (MASTER_BRIEF §9.7). The «کد پیگیری» is Next's error digest, which also
// appears next to the error in the server log (Liara → roiyanfrontend → «لاگ‌ها»).
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const tel = siteConfig.phone.replace(/[^\d+]/g, "");
  return (
    <main id="main" className="mx-auto flex min-h-dvh w-full max-w-[640px] flex-col justify-center bg-bg px-4 py-16">
      <p className="text-xl font-bold text-brand">رویان</p>
      <h1 className="mt-4 text-[26px] font-bold leading-[1.6] text-ink">الان نتوانستیم صفحه را آماده کنیم</h1>
      <p className="mt-2 text-base leading-[1.85] text-muted-foreground">
        ارتباط با سرور ما چند لحظه قطع شده است. چند لحظه بعد دوباره تلاش کنید؛ پاسخ‌ها و پلن شما پاک نشده است.
        {tel ? " اگر عجله دارید، تماس بگیرید." : ""}
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button variant="brand" onClick={() => reset()}>
          دوباره تلاش کنید
        </Button>
        {tel && (
          <Button variant="ghost" href={`tel:${tel}`}>
            <bdi dir="ltr">{toFarsiDigits(siteConfig.phone)}</bdi>
          </Button>
        )}
        <Button variant="ghost" href="/">
          صفحهٔ اصلی
        </Button>
      </div>
      {error.digest && (
        <p className="mt-6 text-[13px] text-muted-foreground">
          کد پیگیری: <bdi dir="ltr" className="font-mono">{error.digest}</bdi>
        </p>
      )}
    </main>
  );
}
