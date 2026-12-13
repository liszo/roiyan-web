"use client";

import * as React from "react";
import { CalendarClock, Download, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { logPlanEvent, quotePlan } from "@/app/(flow)/plan/[code]/actions";
import { cn } from "@/lib/utils";
import type { PlanItem, Totals } from "@/lib/api/types";
import { blockCopy, blockOrder, exampleMonth, priceLines, totalShort, totalText } from "@/lib/plan/format";
import { Switch } from "./Switch";
import "./plan.css";

// The plan with toggles (kit #14–#16 · file 20 §6, file 11 §6): four blocks in a fixed order, live totals,
// locked complements with their reason, exits. Totals always come from the API (POST /quote), never from here.

type Props = {
  code: string;
  items: PlanItem[];
  totals: Totals;
  /** G3/G4: «برای شروع» first and bigger (spec §6). */
  startFirst: boolean;
  /** G2: «دانلود پلن» prominent (spec §7). */
  orgDownload: boolean;
  intro: React.ReactNode;
  outro?: React.ReactNode;
};

export function PlanEditor({ code, items: initialItems, totals: initialTotals, startFirst, orgDownload, intro, outro }: Props) {
  const [items, setItems] = React.useState(initialItems);
  const [totals, setTotals] = React.useState(initialTotals);
  const [disabled, setDisabled] = React.useState<string[]>(() => initialItems.filter((i) => !i.enabled).map((i) => i.key));
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string>();
  const [changed, setChanged] = React.useState(0);
  const [openReason, setOpenReason] = React.useState<string>();
  const seq = React.useRef(0);

  React.useEffect(() => {
    void logPlanEvent(code, "plan_viewed");
    track("plan_viewed");
  }, [code]);

  const byService = React.useMemo(() => new Map(items.map((i) => [i.serviceCode, i])), [items]);

  /** A needed complement stays on while any service that needs it is on (file 11 §6). */
  function lockedFor(item: PlanItem): PlanItem[] {
    return item.lockedBy.map((c) => byService.get(c)).filter((p): p is PlanItem => !!p && p.enabled);
  }

  async function toggle(item: PlanItem, on: boolean) {
    const next = on ? disabled.filter((k) => k !== item.key) : [...disabled, item.key];
    setDisabled(next);
    // Show the switch move at once; the API decides the totals (and what stays locked).
    setItems((prev) => prev.map((i) => (i.key === item.key ? { ...i, enabled: on } : i)));
    setPending(true);
    setError(undefined);
    const id = ++seq.current;
    const res = await quotePlan(code, next);
    if (id !== seq.current) return;
    setPending(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setItems(res.items);
    setTotals(res.totals);
    setChanged((c) => c + 1);
    void logPlanEvent(code, "plan_toggled", { service: item.serviceCode, on });
    track("toggle_changed", { service: item.serviceCode, on });
  }

  function download() {
    void logPlanEvent(code, "plan_pdf");
    track("exit_clicked", { exit: "download" });
    window.print();
  }

  const bookHref = `/rezerv?plan=${encodeURIComponent(code)}`;
  const onBook = () => {
    void logPlanEvent(code, "exit_clicked", { exit: "book_call" });
    track("exit_clicked", { exit: "book_call" });
  };

  const totalsBlock = (compact: boolean) => (
    <TotalsView totals={totals} startFirst={startFirst} compact={compact} changed={changed} pending={pending} />
  );

  return (
    <div className="mx-auto grid max-w-[1120px] gap-8 px-4 pb-40 pt-6 md:px-10 md:pb-16 lg:grid-cols-[1fr_340px] lg:gap-10">
      <div className="min-w-0">
        {intro}

        {blockOrder.map((block) => {
          const rows = items.filter((i) => i.block === block);
          if (!rows.length) return null;
          const c = blockCopy[block];
          return (
            <section key={block} aria-labelledby={`block-${block}`} className="pl-block mt-10">
              <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink/80 pb-2">
                <h2 id={`block-${block}`} className="text-xl font-bold leading-9 text-ink">
                  {c.title}
                </h2>
              </div>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{c.lead}</p>
              {block === "results" && <ResultsRules />}
              <ul className="mt-2">
                {rows.map((item) => {
                  const lockers = lockedFor(item);
                  // Same rule as the API (applyToggles): a line needed by a switched-on service stays on.
                  const locked = lockers.length > 0;
                  const unit = item.role === "unit";
                  const lockerNames = lockers.map((l) => l.nameFa).join("، ");
                  const lines = priceLines(item);
                  const example = exampleMonth(item);
                  const reasonOpen = openReason === item.key;
                  return (
                    <li key={item.key} data-off={!item.enabled || undefined} className="pl-row border-b border-border py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="pl-row-body min-w-0">
                          <h3 className="text-base font-bold leading-8 text-ink">
                            {item.nameFa}
                            {item.phase === 2 && (
                              <span className="ms-2 inline-block rounded-full border border-border px-2 align-middle text-xs font-medium leading-6 text-muted-foreground">فاز ۲</span>
                            )}
                          </h3>
                          {item.resultLineFa && <p className="text-[15px] leading-7 text-muted-foreground">{item.resultLineFa}</p>}
                          <p className="mt-1 text-[15px] font-bold leading-7 tabular-nums text-ink">{lines.main}</p>
                          {lines.sub?.map((s) => (
                            <p key={s} className="text-[13px] leading-6 text-muted-foreground">
                              {s}
                            </p>
                          ))}
                          {item.noteFa && <p className="text-[13px] leading-6 text-muted-foreground">{item.noteFa}</p>}
                          {example && (
                            <p className="mt-2 rounded-[10px] bg-bg px-3 py-2 text-[13px] leading-6 text-ink">
                              <span className="me-1 rounded-full border border-border bg-surface px-2 text-xs font-bold">مثال</span>
                              {example}
                              <span className="block text-muted-foreground">این فقط مثالی از روش محاسبه است، نه پیش‌بینی نتیجه.</span>
                            </p>
                          )}
                        </div>
                        {!locked && (
                          <div className="pl-no-print">
                            <Switch checked={item.enabled} onChange={(on) => toggle(item, on)} label={`${item.nameFa} در پلن باشد`} />
                          </div>
                        )}
                      </div>
                      {locked && (
                        <button
                          type="button"
                          aria-expanded={reasonOpen}
                          aria-controls={`reason-${item.key}`}
                          onClick={() => setOpenReason(reasonOpen ? undefined : item.key)}
                          className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-start text-[13px] font-medium leading-5 text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand"
                        >
                          <Lock aria-hidden className="size-4 shrink-0 text-brand" strokeWidth={2.2} />
                          {unit ? `همراه با ${lockerNames}` : `لازم برای ${lockerNames}`}
                        </button>
                      )}
                      {locked && reasonOpen && (
                        <p id={`reason-${item.key}`} className="pl-reason mt-2 rounded-[10px] bg-brand-tint px-3 py-2 text-[13px] leading-6 text-brand">
                          {unit
                            ? `این بخش همراه ${lockerNames} است؛ اگر آن را از پلن بردارید، این بخش هم برداشته می‌شود.`
                            : `${lockerNames} بدون این خدمت کار نمی‌کند. اگر آن را از پلن بردارید، این یکی را هم می‌توانید بردارید.`}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

        <section aria-labelledby="block-costs" className="pl-block mt-10">
          <h2 id="block-costs" className="border-b-2 border-ink/80 pb-2 text-xl font-bold leading-9 text-ink">
            هزینه‌های شما
          </h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            هزینه‌هایی مثل بودجهٔ تبلیغات و اعتبار پیامک را مستقیم به ارائه‌دهنده‌ها می‌پردازید و در فاکتور ما نمی‌آید.
          </p>
        </section>

        {error && (
          <p role="alert" className="mt-6 rounded-[10px] border border-danger/30 bg-danger/5 px-3 py-2.5 text-sm leading-7 text-danger">
            {error}
          </p>
        )}

        {/* Totals for print and for screens without the side panel. */}
        <section aria-label="مجموع‌ها" className="mt-10 lg:hidden">
          {totalsBlock(false)}
        </section>

        <div className="pl-no-print mt-8 flex flex-col gap-3 sm:flex-row lg:hidden">
          <Button variant={orgDownload ? "brand" : "ghost"} arrow={false} icon={<Download className="size-[18px]" />} onClick={download}>
            دانلود پلن
          </Button>
        </div>

        {outro}
      </div>

      {/* Desktop: sticky side panel with totals and exits. */}
      <aside className="pl-no-print hidden lg:block">
        <div className="sticky top-24 flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5">
          {totalsBlock(false)}
          <Button variant="action" block href={bookHref} onClick={onBook} icon={<CalendarClock className="size-[18px]" />}>
            رزرو تماس
          </Button>
          <Button variant={orgDownload ? "brand" : "ghost"} block arrow={false} icon={<Download className="size-[18px]" />} onClick={download}>
            دانلود پلن
          </Button>
        </div>
      </aside>

      {/* Mobile: the one sticky bar — totals + the primary action. */}
      <div className="pl-no-print fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-[720px] items-center gap-3 px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5">
          <div className="min-w-0 flex-1">{totalsBlock(true)}</div>
          <Button variant="action" size="sm" href={bookHref} onClick={onBook}>
            رزرو تماس
          </Button>
        </div>
      </div>
    </div>
  );
}

function TotalsView({ totals, startFirst, compact, changed, pending }: { totals: Totals; startFirst: boolean; compact: boolean; changed: number; pending: boolean }) {
  const fmt = compact ? totalShort : totalText;
  const start = { label: "برای شروع", help: "پیش‌پرداخت کارهای یک‌باره، به‌علاوهٔ ماه اول پلن‌های ماهانه و هزینهٔ پایه", value: fmt(totals.toStart) };
  const month = { label: "ماه معمول بعد از آن", help: "پلن‌های ماهانه، هزینهٔ پایه و مبلغ نتیجه‌ها در مثال", value: fmt(totals.typicalMonth) };
  const rows = [start, month];

  if (compact) {
    return (
      <dl className="flex flex-col" aria-busy={pending || undefined} aria-live="polite">
        {rows.map((r, i) => (
          <div key={`${r.label}-${changed}`} className="pl-total flex items-baseline justify-between gap-2 rounded-md" data-changed={changed ? "" : undefined}>
            <dt className="shrink-0 text-[12px] leading-6 text-muted-foreground">{r.label}</dt>
            <dd className={cn("truncate font-black leading-6 tabular-nums text-ink", startFirst && i === 0 ? "text-[15px]" : "text-[13px]", pending && "opacity-60")}>{r.value}</dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <div aria-busy={pending || undefined} aria-live="polite">
      <dl className="flex flex-col">
        {rows.map((r, i) => (
          <div key={`${r.label}-${changed}`} className={cn("pl-total rounded-md py-3", i > 0 && "border-t border-border")} data-changed={changed ? "" : undefined}>
            <dt className="text-sm font-medium text-ink">{r.label}</dt>
            <dd className={cn("font-black leading-tight tabular-nums text-ink", startFirst && i === 0 ? "text-[26px]" : i === 0 ? "text-[22px]" : "text-[19px]", pending && "opacity-60")}>{r.value}</dd>
            <dd className="mt-1 text-[12px] leading-5 text-muted-foreground">{r.help}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-1 border-t border-border pt-3 text-[13px] leading-6 text-muted-foreground">هزینه‌های شما در این مجموع‌ها نیست.</p>
      {totals.hasPhase2 && (
        <p className="mt-1 text-[13px] leading-6 text-muted-foreground">
          موردهای «فاز ۲» بیشتر از بودجه‌ای بود که گفتید؛ می‌توانید آن‌ها را بعداً شروع کنید. برای شروع فاز ۱: <span className="font-bold text-ink">{totalText(totals.phase1ToStart)}</span>
        </p>
      )}
    </div>
  );
}

function ResultsRules() {
  return (
    <div className="mt-3 rounded-[12px] bg-brand-dark p-4 text-white">
      <p className="text-[15px] leading-7">هزینهٔ پایه کار ما را پوشش می‌دهد. در ماهی که هیچ نتیجه‌ای ثبت نشود، فقط همین پایه را می‌پردازید.</p>
      <ul className="mt-2 flex flex-col gap-1 text-[13px] leading-6 text-white/80">
        <li>مبلغ نتیجه‌ها در هر ماه حداکثر سه برابر هزینهٔ پایه می‌شود.</li>
        <li>به هر نتیجه تا ۷۲ ساعت می‌توانید اعتراض کنید؛ بعد از آن شمرده می‌شود.</li>
        <li>پیش از شروع، می‌نویسیم هر نتیجه دقیقاً یعنی چه.</li>
      </ul>
    </div>
  );
}
