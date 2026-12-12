// SAMPLE DATA ONLY — shaped like the API response. Real prices come only from
// the API. Delete this file before launch (CLAUDE.md, "Infra gotchas").
import type { Pillar, Service } from "@/lib/api/types";

const pillar = (code: string, nameFa: string, nameEn: string, sortOrder: number): Pillar => ({
  code,
  nameFa,
  nameEn,
  slug: code.toLowerCase(),
  sortOrder,
  icon: null,
  introFa: null,
});

export const mockPillars: Pillar[] = [
  pillar("GA", "تحلیل رشد", "Growth Analysis", 1), // SAMPLE
  pillar("SY", "سیستم‌سازی", "Systematization", 2), // SAMPLE
  pillar("AU", "اتوماسیون و هوش مصنوعی", "Automation & AI", 3), // SAMPLE
  pillar("DS", "راهکارهای دیجیتال", "Digital Solutions", 4), // SAMPLE
  pillar("PM", "مارکتینگ نتیجه‌محور", "Performance Marketing", 5), // SAMPLE
  pillar("VB", "دیده‌شدن و برند", "Visibility & Brand", 6), // SAMPLE
];

const service = (code: string, pillarCode: string, nameFa: string, oneTime: number | null, monthly: number | null): Service => ({
  code,
  pillarCode,
  nameFa,
  nameEn: nameFa,
  resultLineFa: null,
  model: monthly && !oneTime ? "M" : "F",
  oneTime: oneTime === null ? null : { min: oneTime, max: oneTime },
  monthly: monthly === null ? null : { min: monthly, max: monthly },
  billingPeriod: "month",
  groupPrices: [],
  unitFa: null,
  priceNoteFa: null,
  minTermMonths: null,
  outcomeUnits: [],
  groups: ["G1", "G2", "G3", "G4"],
  partnerDelivered: false,
});

export const mockServices: Service[] = [
  service("SAMPLE-GA-1", "GA", "تشخیص و نقشه رشد", 10_000_000, null), // SAMPLE
  service("SAMPLE-SY-1", "SY", "راه‌اندازی سیستم فروش", 20_000_000, 5_000_000), // SAMPLE
  service("SAMPLE-AU-1", "AU", "اتوماسیون پیگیری مشتری", 15_000_000, 3_000_000), // SAMPLE
  service("SAMPLE-VB-1", "VB", "بازطراحی هویت برند", 25_000_000, null), // SAMPLE
];
