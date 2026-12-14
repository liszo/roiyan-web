import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { classifyApiUrl, envReport } from "@/lib/env";
import { PILLAR_SLUG_BY_CODE, legacyRedirects } from "@/lib/redirects";
import { pillarCopy } from "@/lib/copy/pillars";
import { allSlugs, assertUniqueSlugs, servicePath, servicePathByPillarCode } from "@/lib/slugs";

describe("env check (names only)", () => {
  it("classifies API_URL", () => {
    expect(classifyApiUrl(undefined)).toBe("unset");
    expect(classifyApiUrl("http://localhost:4000")).toBe("localhost");
    expect(classifyApiUrl("http://roiyanbackend:3000")).toBe("private-network");
    expect(classifyApiUrl("https://roiyanbackend.liara.run")).toBe("public-https");
    expect(classifyApiUrl("roiyanbackend")).toBe("invalid");
  });
  it("reports missing variables and common mistakes", () => {
    const r = envReport({ NODE_ENV: "production", API_URL: "https://api.roiyan.com/v1/" } as unknown as NodeJS.ProcessEnv);
    expect(r.missing).toEqual(["API_INTERNAL_KEY"]);
    expect(r.errors.join(" ")).toMatch(/\/v1/);
  });
  it("refuses sample data in production unless allowed", () => {
    expect(envReport({ NODE_ENV: "production", USE_MOCK_API: "true" } as unknown as NodeJS.ProcessEnv).errors.length).toBe(1);
    expect(envReport({ NODE_ENV: "production", USE_MOCK_API: "true", ALLOW_MOCK_IN_PROD: "true" } as unknown as NodeJS.ProcessEnv).errors.length).toBe(0);
  });
});

describe("slugs", () => {
  it("redirect slugs equal the pillar copy (and the API seed)", () => {
    expect(Object.fromEntries(pillarCopy.map((p) => [p.code, p.slug]))).toEqual(PILLAR_SLUG_BY_CODE);
    expect(legacyRedirects).toContainEqual({ source: "/khadamat/pm", destination: "/khadamat/marketing", permanent: true });
  });
  it("are unique and build service paths", () => {
    expect(() => assertUniqueSlugs(allSlugs)).not.toThrow();
    expect(() => assertUniqueSlugs({ a: ["x"], b: ["x"] })).toThrow(/Duplicate/);
    expect(servicePath("marketing", "PM3")).toBe("/khadamat/marketing/pm3");
    expect(servicePathByPillarCode("DS", "DS10")).toBe("/khadamat/rahkar-digital/ds10");
  });
});
