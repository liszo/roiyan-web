"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createBooking, requestBookingCode } from "@/app/(flow)/rezerv/actions";
import { cn } from "@/lib/utils";
import type { BookingSlots } from "@/lib/api/types";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { digitsOnly, normalizeMobile, toLatinDigits } from "@/lib/phone";

// Booking (guide 24 step 6.2 · D-080: open 24/7, 20-minute slots). Pick a day, a time, then confirm.
// From a plan page (?plan=CODE) the plan's phone confirms the booking; otherwise an SMS code does.

const PARTS = [
  { id: "morning", label: "صبح", from: 6, to: 12 },
  { id: "afternoon", label: "بعدازظهر", from: 12, to: 18 },
  { id: "evening", label: "شب", from: 18, to: 24 },
  { id: "night", label: "بامداد", from: 0, to: 6 },
] as const;

const hourOf = (timeFa: string) => Number(toLatinDigits(timeFa).split(":")[0]);

export function BookingFlow({ slots, planCode, otpLength = 6 }: { slots: BookingSlots; planCode?: string; otpLength?: number }) {
  const days = slots.days.filter((d) => d.slots.length > 0);
  const [dayIndex, setDayIndex] = React.useState(0);
  const day = days[dayIndex];
  const firstPart = (d = day) => PARTS.find((p) => d?.slots.some((s) => hourOf(s.timeFa) >= p.from && hourOf(s.timeFa) < p.to))?.id ?? "morning";
  const [part, setPart] = React.useState<(typeof PARTS)[number]["id"]>(() => firstPart());
  const [slot, setSlot] = React.useState<string>();
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [code, setCode] = React.useState("");
  const [codeSent, setCodeSent] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string>();
  const [done, setDone] = React.useState<{ weekdayFa: string; dateFa: string; timeFa: string }>();

  if (!days.length) {
    return <p className="rounded-[12px] border border-border bg-surface p-5 text-base leading-8">در روزهای پیش رو وقت خالی نمانده است. لطفاً فردا دوباره سر بزنید.</p>;
  }

  const p = PARTS.find((x) => x.id === part) ?? PARTS[0];
  const visible = day.slots.filter((s) => hourOf(s.timeFa) >= p.from && hourOf(s.timeFa) < p.to);
  const chosen = day.slots.find((s) => s.start === slot) ?? days.flatMap((d) => d.slots).find((s) => s.start === slot);
  const needsCode = !planCode;

  async function submit() {
    setError(undefined);
    const mobile = normalizeMobile(phone);
    if (!slot) return setError("یک زمان را انتخاب کنید.");
    if (needsCode && name.trim().length < 2) return setError("نام را بنویسید.");
    if (!mobile) return setError("شمارهٔ موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.");
    setBusy(true);
    if (needsCode && !codeSent) {
      const r = await requestBookingCode(mobile);
      setBusy(false);
      if (!r.ok) return setError(r.message);
      setCodeSent(true);
      return;
    }
    if (needsCode && code.length < otpLength) {
      setBusy(false);
      return setError("کد تأیید را کامل وارد کنید.");
    }
    const r = await createBooking({ planCode, name: name.trim() || undefined, phone: mobile, code: needsCode ? code : undefined, slotStart: slot });
    setBusy(false);
    if (!r.ok) return setError(r.message);
    setDone(r);
  }

  if (done) {
    return (
      <div role="status" className="rounded-[12px] border border-border bg-surface p-6 text-center">
        <span aria-hidden className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand text-white">
          <Check className="size-7" strokeWidth={3} />
        </span>
        <h2 className="mt-4 text-[22px] font-bold leading-[1.7] text-ink">تماس شما رزرو شد</h2>
        <p className="mt-1 text-base leading-8 text-ink">
          {done.weekdayFa} {done.dateFa}، ساعت <bdi>{done.timeFa}</bdi>
        </p>
        <p className="mt-1 text-sm leading-7 text-muted-foreground">زمان تماس را پیامک می‌کنیم. {slots.callTypeFa}.</p>
        {planCode && (
          <Button variant="ghost" href={`/plan/${planCode}`} className="mt-5">
            بازگشت به پلن
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-32">
      <section aria-labelledby="bk-day">
        <h2 id="bk-day" className="mb-3 text-base font-bold leading-8 text-ink">
          روز
        </h2>
        <div role="radiogroup" aria-labelledby="bk-day" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {days.map((d, i) => {
            const on = i === dayIndex;
            return (
              <button
                key={d.date}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setDayIndex(i);
                  setPart(firstPart(d));
                  setSlot(undefined);
                }}
                className={cn(
                  "flex min-h-16 min-w-[84px] shrink-0 flex-col items-center justify-center rounded-[12px] border px-3 py-2 transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand",
                  on ? "border-brand bg-brand-tint text-brand" : "border-border bg-surface text-ink",
                )}
              >
                <span className={cn("text-[13px] leading-5", on ? "font-bold" : "text-muted-foreground")}>{d.weekdayFa}</span>
                <span className="text-base font-bold leading-7">{d.dateFa}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="bk-time">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="bk-time" className="text-base font-bold leading-8 text-ink">
            ساعت <span className="text-sm font-normal text-muted-foreground">(به وقت تهران)</span>
          </h2>
          <div role="tablist" aria-label="بخش روز" className="flex rounded-full border border-border bg-surface p-1">
            {PARTS.map((x) => {
              const count = day.slots.filter((s) => hourOf(s.timeFa) >= x.from && hourOf(s.timeFa) < x.to).length;
              return (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  aria-selected={x.id === part}
                  disabled={!count}
                  onClick={() => setPart(x.id)}
                  className={cn(
                    "min-h-9 rounded-full px-3 text-[13px] font-medium disabled:opacity-40",
                    x.id === part ? "bg-brand text-white" : "text-ink",
                  )}
                >
                  {x.label}
                </button>
              );
            })}
          </div>
        </div>
        <div role="radiogroup" aria-labelledby="bk-time" className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {visible.map((s) => {
            const on = s.start === slot;
            return (
              <button
                key={s.start}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setSlot(s.start)}
                className={cn(
                  "min-h-11 rounded-full border text-[15px] tabular-nums transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand",
                  on ? "border-brand bg-brand font-bold text-white" : "border-border bg-surface text-ink hover:border-brand/50",
                )}
              >
                <bdi>{s.timeFa}</bdi>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="bk-you" className="rounded-[12px] border border-border bg-surface p-5">
        <h2 id="bk-you" className="text-base font-bold leading-8 text-ink">
          {planCode ? "شمارهٔ موبایلی که با آن پلن را گرفتید" : "نام و شمارهٔ موبایل"}
        </h2>
        <div className="mt-3 flex flex-col gap-4">
          {needsCode && (
            <div>
              <label htmlFor="bk-name" className="mb-1.5 block text-sm font-medium">
                نام
              </label>
              <input id="bk-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} disabled={codeSent} className={inputClass} />
            </div>
          )}
          <div>
            <label htmlFor="bk-phone" className="mb-1.5 block text-sm font-medium">
              شمارهٔ موبایل
            </label>
            <input
              id="bk-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              dir="ltr"
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={codeSent}
              className={cn(inputClass, "text-start [direction:ltr] placeholder:text-end")}
            />
          </div>
          {codeSent && (
            <div>
              <label htmlFor="bk-code" className="mb-1.5 block text-sm font-medium">
                کد تأیید
              </label>
              <input
                id="bk-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                dir="ltr"
                value={toFarsiDigits(code)}
                onChange={(e) => setCode(digitsOnly(e.target.value, otpLength))}
                className={cn(inputClass, "h-14 text-center text-2xl font-bold tracking-[0.4em] [direction:ltr]")}
              />
              <button type="button" onClick={() => { setCodeSent(false); setCode(""); }} className="mt-2 min-h-11 text-sm font-medium text-brand underline underline-offset-4">
                ویرایش شماره
              </button>
            </div>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-4 rounded-[10px] border border-danger/30 bg-danger/5 px-3 py-2.5 text-sm leading-7 text-danger">
            {error}
          </p>
        )}
        {!planCode && (
          <p className="mt-4 text-[13px] leading-6 text-muted-foreground">
            پلن ندارید؟{" "}
            <Link href="/tashkhis" className="font-medium text-brand underline underline-offset-4">
              اول تشخیص رایگان را بگیرید
            </Link>{" "}
            تا تماس دربارهٔ پلن خودتان باشد.
          </p>
        )}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-[720px] flex-col gap-1 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
          <p className="text-center text-[13px] leading-6 text-muted-foreground" aria-live="polite">
            {chosen ? (
              <>
                {day.weekdayFa} {day.dateFa}، ساعت <bdi>{chosen.timeFa}</bdi> — {slots.callTypeFa}
              </>
            ) : (
              slots.callTypeFa
            )}
          </p>
          <Button variant="action" block status={busy ? "loading" : "idle"} onClick={submit}>
            {needsCode && !codeSent ? "ارسال کد تأیید" : "رزرو تماس"}
          </Button>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  "block h-12 w-full rounded-[10px] border border-border bg-surface px-3.5 text-base text-ink outline-none transition-[border-color,box-shadow] focus:border-brand focus:ring-3 focus:ring-brand/25 disabled:bg-bg disabled:text-muted-foreground";
