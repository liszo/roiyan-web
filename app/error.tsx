"use client";

import { Button } from "@/components/ui/button";

// Shown when a page can't reach roiyan-api (or anything else fails). Never shows technical details.
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[640px] flex-col justify-center bg-bg px-4 py-16">
      <p className="text-xl font-bold text-brand">رویان</p>
      <h1 className="mt-4 text-[26px] font-bold leading-[1.6] text-ink">الان نتوانستیم صفحه را آماده کنیم</h1>
      <p className="mt-2 text-base leading-[1.85] text-muted-foreground">چند لحظه بعد دوباره تلاش کنید. پاسخ‌ها و پلن شما پاک نشده است.</p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Button variant="brand" onClick={() => reset()}>
          دوباره تلاش کنید
        </Button>
        <Button variant="ghost" href="/">
          صفحهٔ اصلی
        </Button>
      </div>
    </main>
  );
}
