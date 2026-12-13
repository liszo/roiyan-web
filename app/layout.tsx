import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { cn } from "@/lib/utils";
import { DirectionProvider } from "@/components/ui/direction";

const vazirmatn = localFont({
  src: "./fonts/Vazirmatn-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-vazirmatn",
  preload: true,
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://roiyan.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "رویان | تشخیص و رشد کسب‌وکار", template: "%s · رویان" },
  description: "اول تشخیص می‌دهیم کجا مشتری از دست می‌دهید؛ بعد همان را درست می‌کنیم. پلن با قیمت روشن، و پرداخت برای نتیجه هر جا که نتیجه شمردنی است.",
  applicationName: "رویان",
  openGraph: { type: "website", locale: "fa_IR", siteName: "رویان" },
  // Pre-launch: keep every page out of search results. Remove on launch day
  // together with the rule in app/robots.ts.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0f5c5a",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className={cn("h-full", "antialiased", vazirmatn.variable, "font-sans")}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-ink px-5 py-3 text-sm font-bold text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          رفتن به محتوای اصلی
        </a>
        <DirectionProvider dir="rtl">{children}</DirectionProvider>
      </body>
    </html>
  );
}
