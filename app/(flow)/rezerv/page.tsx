import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getBookingSlots, getWizardConfig } from "@/lib/api/client";

// /rezerv — book a diagnostic call (the main exit until e-Namad, D-081). Slots are never cached.

export const metadata: Metadata = {
  title: "رزرو تماس · رویان",
  description: "یک زمان برای تماس تلفنی با یکی از بنیان‌گذاران رویان انتخاب کنید.",
};

export default function RezervPage({ searchParams }: PageProps<"/rezerv">) {
  return (
    <div className="min-h-dvh bg-bg">
      <SiteHeader tone="app" />
      <main id="main" className="mx-auto max-w-[720px] px-4 pt-6 md:pt-10">
        <h1 className="text-[28px] font-bold leading-[1.6] text-ink md:text-[36px]">رزرو تماس</h1>
        <p className="mt-2 max-w-[560px] text-base leading-[1.85] text-muted-foreground">
          یک زمان انتخاب کنید؛ یکی از بنیان‌گذاران در همان ساعت با شما تماس می‌گیرد و پلن را با هم مرور می‌کنید.
        </p>
        <div className="mt-6">
          <Suspense fallback={<div className="h-64 rounded-[12px] border border-border bg-surface" aria-busy="true" />}>
            <Booking searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

async function Booking({ searchParams }: { searchParams: PageProps<"/rezerv">["searchParams"] }) {
  await connection();
  const [slots, config, params] = await Promise.all([getBookingSlots(), getWizardConfig(), searchParams]);
  const plan = typeof params.plan === "string" && /^[a-z0-9]{6,12}$/.test(params.plan) ? params.plan : undefined;
  return <BookingFlow slots={slots} planCode={plan} otpLength={config.otp.length} />;
}
