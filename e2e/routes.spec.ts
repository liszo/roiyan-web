import { expect, test } from "@playwright/test";

// Every public route from docs/21 §4 (with sample slugs): 200, exactly one h1, a non-empty main,
// and no API error state. Needs the app AND roiyan-api running (or USE_MOCK_API=true).
const routes = [
  "/",
  "/kasb-o-kar",
  "/sazman",
  "/freelancer",
  "/shoroo",
  "/khadamat",
  "/khadamat/marketing",
  "/khadamat/marketing/pm3",
  "/khadamat/rahkar-digital/ds4",
  "/natije-mehvar",
  "/sanat",
  "/sanat/pezeshki",
  "/nemoone-kar",
  "/darbare",
  "/tamas",
  "/qavanin",
  "/harim",
  "/bazgasht",
  "/tashkhis",
  "/rezerv",
  "/panel/login",
];

for (const path of routes) {
  test(`route ${path} renders`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    // Parts of a page stream in after the first paint: wait for them instead of reading once.
    await expect.poll(async () => ((await page.locator("main").first().textContent()) ?? "").trim().length).toBeGreaterThan(40);
    await expect(page.getByText("الان باز نشد")).toHaveCount(0);
    await expect(page.getByText("این صفحه پیدا نشد")).toHaveCount(0);
  });
}

test("old pillar-code address redirects to the slug", async ({ page }) => {
  await page.goto("/khadamat/pm");
  await expect(page).toHaveURL(/\/khadamat\/marketing$/);
});

test("/api/health answers without secrets", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200);
  const text = await res.text();
  expect(text).toContain('"version"');
  expect(text).not.toMatch(/x-internal-key|API_INTERNAL_KEY=/);
});
