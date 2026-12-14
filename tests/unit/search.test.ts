import { describe, expect, it } from "vitest";
import { buildIndex, normalizeFa, search } from "@/lib/search";

const index = buildIndex([
  { kind: "family", href: "/khadamat/tarahi-site", title: "طراحی سایت شرکتی", hint: "سایت چندصفحه‌ای", aliases: ["وبسایت", "وب سایت"] },
  { kind: "family", href: "/khadamat/seo", title: "سئو و دیده‌شدن در گوگل", hint: "رفع مشکلات فنی", aliases: ["seo", "رتبه گوگل"] },
  { kind: "service", href: "/khadamat/rahkar-digital/ds2", title: "وب‌سایت شرکتی", hint: "راهکارهای دیجیتال" },
  { kind: "family", href: "/khadamat/nobat-dehi", title: "رزرو و نوبت‌دهی آنلاین", hint: "نوبت‌دهی با پیامک", aliases: ["نوبت دهی"] },
]);

describe("Persian search", () => {
  it("normalizes Arabic letters, ZWNJ, digits and case", () => {
    expect(normalizeFa("كيك")).toBe("کیک");
    expect(normalizeFa("وب‌سایت")).toBe("وبسایت");
    expect(normalizeFa("۱۲۳ SEO")).toBe("123 seo");
  });
  it("finds a family by its name with or without spaces/ZWNJ", () => {
    expect(search(index, "طراحی سایت")[0].href).toBe("/khadamat/tarahi-site");
    expect(search(index, "طراحیسایت")[0].href).toBe("/khadamat/tarahi-site");
    expect(search(index, "نوبت‌دهی")[0].href).toBe("/khadamat/nobat-dehi");
    expect(search(index, "نوبتدهی")[0].href).toBe("/khadamat/nobat-dehi");
  });
  it("uses aliases and Arabic-keyboard letters", () => {
    expect(search(index, "SEO")[0].href).toBe("/khadamat/seo");
    expect(search(index, "وبسايت").map((r) => r.href)).toContain("/khadamat/tarahi-site");
  });
  it("puts families before single services at the same rank", () => {
    expect(search(index, "سایت شرکتی")[0].kind).toBe("family");
  });
  it("returns nothing for an empty query", () => {
    expect(search(index, "  ")).toEqual([]);
  });
});
