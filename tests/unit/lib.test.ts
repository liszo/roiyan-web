import { describe, expect, it } from "vitest";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { endOfCurrentJalaliMonth, formatJalali, persianMonthName } from "@/lib/jalali";
import { formatMillions, formatToman, formatTomanRange, formatTomanShort } from "@/lib/money";
import { digitsOnly, normalizeMobile, toLatinDigits } from "@/lib/phone";
import { decodeUtm, encodeUtm, pickUtm } from "@/lib/utm";
import { sceneState, stageAt } from "@/components/effects/hero/timeline";

describe("digits", () => {
  it("Latin → Persian, keeps other characters", () => {
    expect(toFarsiDigits("09121234567")).toBe("۰۹۱۲۱۲۳۴۵۶۷");
    expect(toFarsiDigits("72%")).toBe("۷۲%");
  });
  it("Persian and Arabic → Latin", () => {
    expect(toLatinDigits("۰۹۱۲ ٣٤٥")).toBe("0912 345");
  });
});

describe("jalali", () => {
  it("formats Tehran dates", () => {
    expect(formatJalali("2026-12-12T08:00:00Z")).toBe("۱۴۰۵/۰۹/۲۱");
    expect(persianMonthName("2026-12-12T08:00:00Z")).toBe("آذر");
  });
  it("month end: Azar 1405 has 30 days", () => {
    expect(formatJalali(endOfCurrentJalaliMonth("2026-12-12T08:00:00Z"))).toBe("۱۴۰۵/۰۹/۳۰");
  });
  it("month end: Esfand in leap year 1403 is the 30th, in 1404 the 29th", () => {
    expect(formatJalali(endOfCurrentJalaliMonth("2025-03-10T08:00:00Z"))).toBe("۱۴۰۳/۱۲/۳۰");
    expect(formatJalali(endOfCurrentJalaliMonth("2026-03-10T08:00:00Z"))).toBe("۱۴۰۴/۱۲/۲۹");
  });
  it("month end on the last day is that day", () => {
    expect(formatJalali(endOfCurrentJalaliMonth("2026-12-20T08:00:00Z"))).toBe("۱۴۰۵/۰۹/۳۰");
  });
});

describe("money", () => {
  it("toman with «٬»", () => {
    expect(formatToman(12500000)).toBe("۱۲٬۵۰۰٬۰۰۰");
    expect(formatToman(-3000)).toBe("−۳٬۰۰۰");
  });
  it("ranges, from-prices and short forms", () => {
    expect(formatTomanRange(20_000_000, 24_000_000)).toBe("۲۰٬۰۰۰٬۰۰۰ تا ۲۴٬۰۰۰٬۰۰۰ تومان");
    expect(formatTomanRange(5_000_000, null)).toBe("از ۵٬۰۰۰٬۰۰۰ تومان");
    expect(formatTomanRange(3_000_000, 3_000_000)).toBe("۳٬۰۰۰٬۰۰۰ تومان");
    expect(formatTomanRange(null, null)).toBeNull();
    expect(formatMillions(40_500_000)).toBe("۴۰٫۵");
    expect(formatTomanShort(15_000_000)).toBe("۱۵ میلیون تومان");
    expect(formatTomanShort(300_000)).toBe("۳۰۰٬۰۰۰ تومان");
  });
});

describe("phone", () => {
  it("normalises Iranian mobiles", () => {
    expect(normalizeMobile("۰۹۱۲ ۳۴۵ ۶۷۸۹")).toBe("09123456789");
    expect(normalizeMobile("+98 912 345 6789")).toBe("09123456789");
    expect(normalizeMobile("00989123456789")).toBe("09123456789");
    expect(normalizeMobile("9123456789")).toBe("09123456789");
  });
  it("rejects non-mobiles", () => {
    expect(normalizeMobile("02188776655")).toBeNull();
    expect(normalizeMobile("0912345")).toBeNull();
  });
  it("OTP digits only", () => {
    expect(digitsOnly("۱۲-۳۴ ۵۶۷", 6)).toBe("123456");
  });
});

describe("utm", () => {
  it("picks, encodes and decodes first-touch UTM", () => {
    const utm = pickUtm({ utm_source: "sms", utm_campaign: " azar ", other: "x" });
    expect(utm).toEqual({ utm_source: "sms", utm_campaign: "azar" });
    expect(decodeUtm(encodeUtm(utm))).toEqual(utm);
    expect(decodeUtm("not-json")).toEqual({});
  });
});

describe("hero timeline", () => {
  it("scan → leak → fix → result", () => {
    expect(stageAt(0.1)).toBe("scan");
    expect(stageAt(0.4)).toBe("leak");
    expect(stageAt(0.6)).toBe("fix");
    expect(stageAt(0.95)).toBe("result");
  });
  it("sealed at the end, leaking at the leak stage", () => {
    expect(sceneState(1).seal).toBe(1);
    expect(sceneState(0.45).seal).toBe(0);
    expect(sceneState(0.45).leakGlow).toBeGreaterThan(0.5);
    expect(sceneState(0.5).scanAlpha).toBe(0);
  });
});
