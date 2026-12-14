import { Button } from "@/components/ui/button";
import { siteConfig } from "@/content/site-config";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { RetryButton } from "./RetryButton";

// Calm Persian error for one part of a page when the API doesn't answer (MASTER_BRIEF §9.7):
// what happened in plain words, try again, the phone number (when set), «رزرو تماس», and a short
// reference that matches the server log line. Never a blank area, never technical details.

export function DataError({ what = "این بخش", reference, className }: { what?: string; reference: string; className?: string }) {
  const tel = siteConfig.phone.replace(/[^\d+]/g, "");
  return (
    <div role="alert" className={["rounded-[12px] border border-border bg-bg p-5 md:p-6", className].filter(Boolean).join(" ")}>
      <p className="text-lg font-bold text-ink">{what} الان باز نشد</p>
      <p className="mt-2 max-w-[60ch] text-[15px] leading-8 text-muted-foreground">
        ارتباط با سرور ما چند لحظه قطع شده است. یک بار دیگر تلاش کنید؛ اگر باز هم نشد،{" "}
        {tel ? "با ما تماس بگیرید یا زمان تماس رزرو کنید." : "زمان تماس رزرو کنید تا با شما تماس بگیریم."}
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <RetryButton />
        <Button variant="ghost" href="/rezerv">
          رزرو تماس
        </Button>
        {tel && (
          <Button variant="ghost" href={`tel:${tel}`}>
            <bdi dir="ltr">{toFarsiDigits(siteConfig.phone)}</bdi>
          </Button>
        )}
      </div>
      <p className="mt-4 text-[13px] text-muted-foreground">
        کد پیگیری: <bdi dir="ltr" className="font-mono">{reference}</bdi>
      </p>
    </div>
  );
}
