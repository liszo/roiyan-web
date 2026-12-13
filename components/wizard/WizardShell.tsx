"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { copy } from "@/lib/wizard/flow";
import "./wizard.css";

// Wizard shell (kit #09 · DESIGN.md §7): back, progress «مرحله x از n», one question, sticky next.
// The bottom bar is the only sticky bar on the screen; content gets padding so it is never covered.

export function WizardShell({
  n,
  total,
  onBack,
  backHref,
  children,
  footer,
}: {
  n: number;
  total: number;
  /** Back to the previous screen; answers are kept. */
  onBack?: () => void;
  /** On the first screen «بازگشت» leaves the wizard. */
  backHref?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const pct = Math.round((n / total) * 100);
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="sticky top-0 z-20 border-b border-border bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-[640px] flex-col gap-2 px-4 pb-3 pt-2">
          <div className="flex h-12 items-center justify-between gap-3">
            {onBack ? (
              <IconButton label={copy.back} icon={<ArrowRight strokeWidth={2.2} />} onClick={onBack} />
            ) : backHref ? (
              <Link
                href={backHref}
                aria-label={copy.back}
                className="flex size-11 items-center justify-center rounded-full text-brand focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <ArrowRight className="size-5" strokeWidth={2.2} />
              </Link>
            ) : (
              <span className="size-11" />
            )}
            <Link href="/" className="text-lg font-bold text-brand" aria-label="رویان، صفحهٔ اصلی">
              رویان
            </Link>
            <span className="min-w-11 text-end text-sm tabular-nums text-muted-foreground">{copy.progress(n, total)}</span>
          </div>
          <div
            role="progressbar"
            aria-label={copy.progress(n, total)}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={n}
            className="wz-progress h-1.5 w-full overflow-hidden rounded-full bg-[#e3eae9]"
          >
            <span className="block h-full rounded-full bg-brand" style={{ inlineSize: `${pct}%` }} />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-[640px] flex-1 px-4 pb-36 pt-6">{children}</main>

      {footer && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/95 backdrop-blur">
          <div className="mx-auto max-w-[640px] px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">{footer}</div>
        </div>
      )}
    </div>
  );
}

/** The question as the screen's heading; focused on every screen change so screen readers announce it. */
export function Question({ children, hint, hintId }: { children: React.ReactNode; hint?: React.ReactNode; hintId?: string }) {
  const ref = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="mb-5">
      <h1 ref={ref} tabIndex={-1} className="text-[22px] font-bold leading-[1.7] text-ink outline-none md:text-2xl">
        {children}
      </h1>
      {hint && (
        <p id={hintId} className="mt-1.5 text-sm leading-7 text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}
