import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PlanEditor } from "@/components/plan/PlanEditor";
import { ScoreCard } from "@/components/score/ScoreCard";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getPlan } from "@/lib/api/client";
import type { PlanView } from "@/lib/api/types";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { formatJalaliLong } from "@/lib/jalali";
import { scoreLabels, scoreSentence } from "@/lib/plan/format";

// /plan/[code] — the visitor's plan (file 20 §7, content/plan.md). Never cached: every plan is personal and
// gets new versions after the call. Anyone with the link can read it (D-047); nothing here is editable data.

export const metadata: Metadata = {
  title: "پلن شما · رویان",
  robots: { index: false, follow: false },
};

export default function PlanPage({ params }: PageProps<"/plan/[code]">) {
  return (
    <div className="min-h-dvh bg-bg">
      <SiteHeader tone="app" />
      <main id="main">
        <Suspense fallback={<PlanSkeleton />}>
          <PlanLoader params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function PlanLoader({ params }: { params: PageProps<"/plan/[code]">["params"] }) {
  await connection();
  const { code } = await params;
  const plan = await getPlan(code);
  if (!plan) notFound();

  const org = plan.lead.group === "G2";
  const biz = plan.lead.wordingFa ?? (org ? "سازمانتان" : "کسب‌وکارتان");
  const s = scoreLabels(plan.score);
  const current = plan.versions.find((v) => v.version === plan.version);
  const hasRange = plan.items.some((i) => i.enabled && (!i.price.firm || i.model === "S" || i.model === "H"));

  return (
    <PlanEditor
      code={plan.code}
      items={plan.items}
      totals={plan.totals}
      startFirst={plan.lead.group === "G3" || plan.lead.group === "G4"}
      orgDownload={org}
      intro={
        <>
          <PlanHeader plan={plan} versionDate={current?.publishedAt ?? plan.publishedAt} />
          <div className="mt-6">
            <ScoreCard
              label={s.label}
              value={s.value}
              scale={s.scale}
              levelName={s.levelName}
              weakestCode={plan.score.weakestPillar.code}
              pillars={plan.score.pillars.map((p) => ({ code: p.code, name: p.nameFa, score: p.score }))}
              footer={
                <>
                  <p className="font-bold">{scoreSentence(plan.score, biz)}</p>
                  <p>
                    بر پایهٔ پاسخ‌های شما، ضعیف‌ترین بخش {biz} «{plan.score.weakestPillar.nameFa}» است.
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    این امتیاز فقط از روی پاسخ‌های شما حساب شده است. برای تشخیص کامل‌تر، {org ? "سازمان شما" : "کسب‌وکار شما"} را دقیق‌تر بررسی می‌کنیم.
                  </p>
                </>
              }
            />
          </div>
          <Notes plan={plan} />
          <h2 className="sr-only">پلن شما</h2>
          {hasRange && (
            <p className="mt-6 text-[13px] leading-6 text-muted-foreground">بعضی قیمت‌ها بازه است؛ قیمت دقیق آن‌ها بعد از تشخیص تعیین می‌شود.</p>
          )}
        </>
      }
      outro={
        <p className="mt-10 border-t border-border pt-4 text-[13px] leading-6 text-muted-foreground">
          این پلن با قیمت‌های روزی که ساخته شد ذخیره شده است. اگر قیمت‌ها بعداً عوض شود، این پلن تغییر نمی‌کند.
        </p>
      }
    />
  );
}

function PlanHeader({ plan, versionDate }: { plan: PlanView; versionDate: string }) {
  const who = plan.lead.company ? `${plan.lead.name} — ${plan.lead.company}` : plan.lead.name;
  const versionLabel =
    plan.version > 1
      ? `نسخهٔ ${toFarsiDigits(plan.version)} — به‌روزشده پس از تماس، ${formatJalaliLong(versionDate)}`
      : `نسخهٔ ۱ — ${formatJalaliLong(versionDate)}`;
  return (
    <header>
      <p className="text-sm font-medium text-brand">
        <span className="tabular-nums">{who}</span>
      </p>
      <h1 className="mt-1 text-[28px] font-bold leading-[1.6] text-ink md:text-[36px]">پلن شما</h1>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] leading-6">
        <span className="inline-flex items-center rounded-full border border-brand px-3 py-1 font-bold text-brand">قیمت‌ها تا پایان {plan.validMonthFa} معتبر است.</span>
        <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-muted-foreground">{versionLabel}</span>
      </div>
    </header>
  );
}

function Notes({ plan }: { plan: PlanView }) {
  const notes: string[] = [];
  if (plan.lead.roleNoteFa) notes.push(plan.lead.roleNoteFa);
  if (plan.lead.group === "G2") {
    notes.push("قرارداد رسمی بعد از تشخیص تنظیم می‌شود.");
    notes.push("جز خودِ تشخیص، قیمت‌ها پس از آن و به‌صورت بازه تعیین می‌شود.");
    if (plan.lead.invoiceNeeded) notes.push("گفتید فاکتور رسمی لازم دارید؛ این را در تماس هماهنگ می‌کنیم.");
  }
  // The API's role note for R-FIN is the invoice sentence itself; show each sentence once.
  const unique = [...new Set(notes)];
  if (!unique.length) return null;
  return (
    <ul className="mt-5 flex flex-col gap-1.5 rounded-[12px] border border-border bg-surface p-4 text-[15px] leading-7 text-ink">
      {unique.map((n) => (
        <li key={n} className="flex gap-2">
          <span aria-hidden className="mt-3 size-1.5 shrink-0 rounded-full bg-brand" />
          {n}
        </li>
      ))}
    </ul>
  );
}

function PlanSkeleton() {
  return (
    <div className="mx-auto max-w-[1120px] px-4 pt-6 md:px-10" aria-busy="true">
      <div className="h-9 w-40 rounded-md bg-[#e3eae9]" />
      <div className="mt-6 h-[360px] max-w-[680px] rounded-[12px] border border-border bg-surface" />
    </div>
  );
}
