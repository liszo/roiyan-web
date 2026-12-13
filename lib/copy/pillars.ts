// The six pillars written as the problem they solve (DESIGN.md §2: problems, not service names).
// Names and slugs come from the API (table `pillars`); this file only adds the problem wording.
// Slugs are mirrored here for the navbar, which must render without the API (CLAUDE.md infra: build has no API).
// Keep them equal to roiyan-api src/db/seed/catalog.ts → pillarSeed.

import type { PillarCode } from "@/lib/api/types";

export type PillarCopy = { code: PillarCode; slug: string; name: string; problem: string; fix: string };

export const pillarCopy: PillarCopy[] = [
  { code: "GA", slug: "tahlil-roshd", name: "تحلیل رشد", problem: "نمی‌دانید مشکل اصلی کجاست", fix: "وضعیت کسب‌وکار را بررسی می‌کنیم و نقطه‌های ضعفش را با عدد نشان می‌دهیم." },
  { code: "SY", slug: "system-sazi", name: "سیستم‌سازی", problem: "همه‌چیز به چند نفر وابسته است", fix: "روال‌ها، نقش‌ها و ابزار پیگیری مشتری را می‌نویسیم و راه می‌اندازیم." },
  { code: "AU", slug: "automation", name: "اتوماسیون و هوش مصنوعی", problem: "کارهای تکراری وقت می‌گیرد", fix: "پیامک‌ها، پاسخ‌ها و کارهای تکراری را خودکار می‌کنیم." },
  { code: "DS", slug: "rahkar-digital", name: "راهکارهای دیجیتال", problem: "سایت یا سیستم درست ندارید", fix: "صفحه، سایت، فروشگاه یا سیستم نوبت‌دهی می‌سازیم." },
  { code: "PM", slug: "marketing", name: "مارکتینگ نتیجه‌محور", problem: "مشتری جدید کافی نمی‌رسد", fix: "کمپین اجرا می‌کنیم و هر سرنخ و نوبتی را که می‌آید، می‌شماریم." },
  { code: "VB", slug: "brand", name: "دیده‌شدن و برند", problem: "کسی شما را در اینترنت پیدا نمی‌کند", fix: "ثبت روی نقشه، سئو، اینستاگرام و هویت برند را درست می‌کنیم." },
];

export const pillarBySlug = (slug: string) => pillarCopy.find((p) => p.slug === slug);
export const pillarByCode = (code: string) => pillarCopy.find((p) => p.code === code);
