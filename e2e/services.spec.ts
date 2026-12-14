import { expect, test } from "@playwright/test";

// Fix pack C acceptance: search the menu for «طراحی سایت» and land on the popular service; family pages
// render from the API; the archive filters update the URL. Needs the app and roiyan-api running.

test("menu search finds «طراحی سایت» and opens it", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    // A tap before the page's scripts load does nothing yet; tap again like a person would.
    await expect(async () => {
      await page.getByRole("button", { name: "باز کردن منو" }).click();
      await expect(page.locator("#sheet-search")).toBeVisible({ timeout: 1000 });
    }).toPass();
    await page.locator("#sheet-search").fill("طراحی سایت");
  } else {
    await page.getByRole("button", { name: "خدمات" }).click();
    await page.locator("#menu-search").fill("طراحي سايت"); // Arabic-keyboard letters on purpose
  }
  await page.getByRole("option").first().getByRole("link").click();
  await expect(page).toHaveURL(/\/khadamat\/tarahi-site$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("سایت"); // the previous page stays in the DOM, hidden (Next 16)
});

for (const slug of ["tarahi-site", "seo", "nobat-dehi", "crm", "khodkarsazi"]) {
  test(`popular service /khadamat/${slug} lists its services with prices`, async ({ page }) => {
    const res = await page.goto(`/khadamat/${slug}`);
    expect(res?.status()).toBe(200);
    await expect(page.locator("#fit ~ * li, section li").filter({ hasText: "تومان" }).first()).toBeVisible();
    await expect(page.getByText("قیمت پس از تشخیص")).toHaveCount(0);
  });
}

test("a group with no matching services gets a graceful note", async ({ page }) => {
  await page.goto("/khadamat/instagram?g=G2");
  await expect(page.getByText("این بخش برای گروهی که انتخاب کرده‌اید خدمتی ندارد.")).toBeVisible();
});

test("archive filters update the URL", async ({ page }) => {
  await page.goto("/khadamat");
  await page.getByRole("group", { name: "مدل قیمت" }).getByRole("button", { name: "ماهانه" }).click();
  await expect(page).toHaveURL(/m=M/);
  await expect(page.getByText("پلن ماهانه").first()).toBeVisible();
});

test("unknown popular-service slug shows not found", async ({ page }) => {
  await page.goto("/khadamat/no-such-thing");
  await expect(page.getByText("این صفحه پیدا نشد")).toBeVisible();
});
