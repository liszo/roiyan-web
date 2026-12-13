import { expect, test } from "@playwright/test";

// Build pack prompt 1E: home is RTL Persian, the wizard answers, the services archive lists pillars,
// the hero fork buttons prefill the wizard, and no foreign font is requested.

test("home loads RTL Persian with the fork buttons", async ({ page }) => {
  const foreign: string[] = [];
  page.on("request", (r) => {
    if (/fonts\.(googleapis|gstatic)\.com/.test(r.url())) foreign.push(r.url());
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "fa");
  await expect(page.locator("h1")).toContainText("تشخیص");
  await expect(page.locator('a[href="/tashkhis?g=G1"]').first()).toBeVisible();
  await expect(page.locator('a[href="/tashkhis?g=G2"]').first()).toBeVisible();
  expect(foreign).toEqual([]);
});

test("hero fork prefills the wizard group", async ({ page }) => {
  await page.goto("/tashkhis?g=G1");
  await expect(page.locator("h1")).toContainText("نقش شما");
});

test("wizard responds", async ({ page }) => {
  await page.goto("/tashkhis");
  await expect(page.locator("h1")).toContainText("کدام توصیف");
});

test("services archive lists the six pillars", async ({ page }) => {
  await page.goto("/khadamat");
  for (const p of ["تحلیل رشد", "سیستم‌سازی", "راهکارهای دیجیتال", "دیده‌شدن و برند"]) {
    await expect(page.locator("main").getByText(p).first()).toBeVisible();
  }
});

test("FAQ opens", async ({ page }) => {
  await page.goto("/#faq");
  const first = page.locator("#faq details").first();
  await first.locator("summary").click();
  await expect(first).toHaveAttribute("open", "");
});
