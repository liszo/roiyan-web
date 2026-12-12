import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site/SiteHeader";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <SiteHeader tone="app" />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col justify-center px-4 py-16">
        <p className="text-sm font-medium text-brand">۴۰۴</p>
        <h1 className="mt-2 text-[28px] font-bold leading-[1.6] text-ink">این صفحه پیدا نشد</h1>
        <p className="mt-2 text-base leading-[1.85] text-muted-foreground">
          اگر دنبال پلن خود هستید، لینک پیامک‌شده را دوباره باز کنید. می‌توانید تشخیص را از اول هم شروع کنید.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button variant="action" href="/tashkhis">
            شروع تشخیص رایگان
          </Button>
          <Button variant="ghost" href="/">
            صفحهٔ اصلی
          </Button>
        </div>
      </main>
    </div>
  );
}
