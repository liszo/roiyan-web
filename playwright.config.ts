import { defineConfig, devices } from "@playwright/test";

// Smoke tests against a running app: `npm run dev` (or `npm start`) with the API up, then `npm run test:e2e`.
// BASE_URL overrides the address (e.g. the Liara preview).
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  use: { baseURL: process.env.BASE_URL ?? "http://localhost:3000", locale: "fa-IR" },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
  ],
});
