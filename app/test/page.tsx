import { Suspense } from "react";
import { connection } from "next/server";
import { getPillars, getServices } from "@/lib/api/client";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { formatTomanWithUnit } from "@/lib/money";

export const metadata = { robots: { index: false } };

async function SampleData() {
  // Render at request time, not during `next build`: the build server (Liara)
  // doesn't need API_URL / USE_MOCK_API, only the running app does.
  await connection();
  const [pillars, services] = await Promise.all([getPillars(), getServices()]);
  const sample = services[0];

  return (
    <>
      <ol className="mb-8 flex flex-col gap-2">
        {pillars.map((p, i) => (
          <li key={p.code} className="leading-8">
            {toFarsiDigits(i + 1)}. {p.nameFa}
          </li>
        ))}
      </ol>
      {sample?.oneTime?.min != null && (
        <p className="leading-8">
          {sample.nameFa}: {formatTomanWithUnit(sample.oneTime.min)}
        </p>
      )}
    </>
  );
}

export default function TestPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16">
      <h1 className="mb-6 text-2xl font-bold">ستون‌ها (داده نمونه)</h1>
      <Suspense fallback={<p>در حال بارگذاری…</p>}>
        <SampleData />
      </Suspense>
    </main>
  );
}
