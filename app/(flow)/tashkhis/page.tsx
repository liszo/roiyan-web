import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { Wizard } from "@/components/wizard/Wizard";
import { getWizardConfig, getWizardSession } from "@/lib/api/client";
import { decodeUtm, pickUtm, UTM_COOKIE } from "@/lib/utm";
import { pathFor, type Answers, type Group, type StepId } from "@/lib/wizard/flow";

// /tashkhis — the free diagnostic wizard (file 20 §3, guide 24 step 6.2).
// ?g=G1 / ?g=G2 come from the home page buttons and skip screen 1. utm_* are kept on the session.

export const metadata: Metadata = {
  title: "تشخیص رایگان · رویان",
  description: "با چند سؤال کوتاه ضعیف‌ترین بخش کسب‌وکارتان را می‌بینید و پلنی با قیمت روشن می‌گیرید.",
};

const GROUPS: Group[] = ["G1", "G2", "G3", "G4"];

export default function TashkhisPage({ searchParams }: PageProps<"/tashkhis">) {
  return (
    <Suspense fallback={<WizardSkeleton />}>
      <WizardLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function WizardLoader({ searchParams }: { searchParams: PageProps<"/tashkhis">["searchParams"] }) {
  await connection();
  const [config, params, jar] = await Promise.all([getWizardConfig(), searchParams, cookies()]);
  const g = typeof params.g === "string" && GROUPS.includes(params.g as Group) ? (params.g as Group) : undefined;
  // utm_* on this URL, else the first-touch campaign kept by proxy.ts (lib/utm.ts).
  const fromUrl = pickUtm(params);
  const utm = Object.keys(fromUrl).length ? fromUrl : decodeUtm(jar.get(UTM_COOKIE)?.value);

  // Resume an unfinished session after a refresh (cookie set by the first save).
  const id = jar.get("roiyan_wizard")?.value;
  const session = id ? await getWizardSession(id).catch(() => null) : null;
  let answers: Answers = (session?.answers as Answers | undefined) ?? {};
  let step: StepId = "group";

  // ?industry= (from /sanat pages) pre-selects screen 3; the visitor still sees and can change it.
  const industry = typeof params.industry === "string" && /^[a-z_]{2,20}$/.test(params.industry) ? params.industry : undefined;

  if (g && g !== answers.group) {
    answers = { group: g, ...(industry && g !== "G4" ? { industry } : {}) };
    step = pathFor(g)[1];
  } else if (session && answers.group) {
    // Continue on the screen after the last one saved. lastScreen counts API screens (1–9);
    // G3/G4 skip screen 2, so their position in the path is one lower.
    const path = pathFor(answers.group).filter((s) => s !== "insight");
    const skipRole = answers.group === "G3" || answers.group === "G4";
    const index = Math.max(0, session.lastScreen - (skipRole ? 1 : 0));
    step = path[Math.min(index, path.length - 1)] ?? "group";
  }

  return <Wizard config={config} initialAnswers={answers} initialStep={step} utm={Object.keys(utm).length ? utm : undefined} />;
}

function WizardSkeleton() {
  return (
    <div className="flex min-h-dvh flex-col bg-bg" aria-busy="true">
      <div className="border-b border-border px-4 py-5">
        <div className="mx-auto h-1.5 max-w-[640px] rounded-full bg-[#e3eae9]" />
      </div>
      <div className="mx-auto w-full max-w-[640px] px-4 pt-8">
        <div className="h-7 w-3/4 rounded-md bg-[#e3eae9]" />
        <div className="mt-6 flex flex-col gap-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-[12px] border border-border bg-surface" />
          ))}
        </div>
      </div>
    </div>
  );
}
