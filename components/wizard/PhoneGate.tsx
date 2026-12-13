"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { completeWizard, requestCode } from "@/app/(flow)/tashkhis/actions";
import { cn } from "@/lib/utils";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { digitsOnly, normalizeMobile } from "@/lib/phone";
import { phoneGate as t, type Answers, type WizardConfig } from "@/lib/wizard/flow";
import { WizardShell } from "./WizardShell";
import "./wizard.css";

// Phone gate (kit #12 · DESIGN.md §5 rule 9, §7): name + mobile → SMS code → the API builds the plan.
// Only the final results sit behind it. The score preview behind the form is blurred: nothing is readable.

type Stage = "details" | "code" | "building";

export function PhoneGate({
  answers,
  otp,
  n,
  total,
  onBack,
}: {
  answers: Answers;
  otp: WizardConfig["otp"];
  n: number;
  total: number;
  onBack: () => void;
}) {
  const router = useRouter();
  const org = answers.group === "G2";
  const [stage, setStage] = React.useState<Stage>("details");
  const [name, setName] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [code, setCode] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string>();
  const [fieldErrors, setFieldErrors] = React.useState<{ name?: string; company?: string; phone?: string; code?: string }>({});
  const [resendAt, setResendAt] = React.useState(0);
  const [now, setNow] = React.useState(() => Date.now());
  const codeRef = React.useRef<HTMLInputElement>(null);

  // Resend countdown (120 s by default, from the API).
  React.useEffect(() => {
    if (stage !== "code") return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [stage]);
  const wait = Math.max(0, Math.ceil((resendAt - now) / 1000));

  async function send() {
    const errs: typeof fieldErrors = {};
    const mobile = normalizeMobile(phone);
    if (name.trim().length < 2) errs.name = t.nameRequired;
    if (org && company.trim().length < 2) errs.company = t.companyRequired;
    if (!mobile) errs.phone = t.phoneInvalid;
    setFieldErrors(errs);
    setError(undefined);
    if (Object.keys(errs).length || !mobile) return;
    setBusy(true);
    const res = await requestCode(mobile);
    setBusy(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setPhone(mobile);
    setResendAt(Date.now() + res.resendAfterSeconds * 1000);
    setNow(Date.now());
    setCode("");
    setStage("code");
    requestAnimationFrame(() => codeRef.current?.focus());
  }

  async function resend() {
    setError(undefined);
    setBusy(true);
    const res = await requestCode(phone);
    setBusy(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setResendAt(Date.now() + res.resendAfterSeconds * 1000);
    setNow(Date.now());
  }

  async function verify(value = code) {
    if (value.length < otp.length) {
      setFieldErrors({ code: t.codeInvalid });
      return;
    }
    setFieldErrors({});
    setError(undefined);
    setStage("building");
    const res = await completeWizard({ name: name.trim(), phone, code: value, company: org ? company.trim() : undefined, answers });
    if (!res.ok) {
      setStage("code");
      setError(res.message);
      setCode("");
      requestAnimationFrame(() => codeRef.current?.focus());
      return;
    }
    track("phone_verified", { group: answers.group });
    router.push(`/plan/${res.planCode}`);
  }

  const footer =
    stage === "details" ? (
      <Button variant="action" block status={busy ? "loading" : "idle"} onClick={send}>
        {t.send}
      </Button>
    ) : stage === "code" ? (
      <Button variant="action" block status={busy ? "loading" : "idle"} onClick={() => verify()}>
        {t.verify}
      </Button>
    ) : null;

  return (
    <WizardShell n={n} total={total} onBack={stage === "details" ? onBack : stage === "code" ? () => setStage("details") : undefined} footer={footer}>
      <div className="relative">
        {/* Blurred score preview: decoration only, no readable numbers (deck §11). */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 select-none opacity-70 blur-[7px]">
          <div className="rounded-[12px] border border-border bg-surface p-5">
            <div className="h-16 w-28 rounded-lg bg-brand/30" />
            <div className="mt-5 flex flex-col gap-3">
              {[78, 56, 34, 70, 62, 80].map((w, i) => (
                <div key={i} className="h-2 rounded-full bg-[#eef2f1]">
                  <div className={cn("h-full rounded-full", i === 2 ? "bg-action-dark" : "bg-brand")} style={{ width: `${w}%` }} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className={cn(
            "wz-screen relative mt-10 rounded-[14px] border border-white/40 p-5 shadow-[0_8px_32px_-12px_rgb(11_72_70/0.25)] md:p-6",
            "bg-surface/90 supports-[backdrop-filter]:bg-surface/80 supports-[backdrop-filter]:backdrop-blur-xl",
            stage === "building" && "wz-building bg-surface",
          )}
        >
          {stage === "details" && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
            >
              <h1 tabIndex={-1} className="text-[22px] font-bold leading-[1.7] text-ink">
                {t.title}
              </h1>
              <p className="mt-1 text-[15px] leading-7 text-muted-foreground">{t.lead}</p>

              <div className="mt-5 flex flex-col gap-4">
                <Field id="pg-name" label={t.name} error={fieldErrors.name}>
                  <input id="pg-name" name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass(!!fieldErrors.name)} />
                </Field>
                {org && (
                  <Field id="pg-company" label={t.company} error={fieldErrors.company}>
                    <input
                      id="pg-company"
                      name="organization"
                      autoComplete="organization"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className={inputClass(!!fieldErrors.company)}
                    />
                  </Field>
                )}
                <Field id="pg-phone" label={t.phone} error={fieldErrors.phone}>
                  <input
                    id="pg-phone"
                    name="tel"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    dir="ltr"
                    placeholder={t.phonePlaceholder}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={cn(inputClass(!!fieldErrors.phone), "text-start tracking-wide [direction:ltr] placeholder:text-end")}
                  />
                </Field>
              </div>

              <p className="mt-4 text-[13px] leading-6 text-muted-foreground">
                {t.why}{" "}
                {/* [TODO] /harim is built with the legal pages (guide 24 step 1, row 8). */}
                <Link href="/harim" prefetch={false} className="font-medium text-brand underline underline-offset-4">
                  {t.privacy}
                </Link>
              </p>
              {/* Enter submits; the visible button is in the sticky bar. */}
              <button type="submit" hidden />
            </form>
          )}

          {stage === "code" && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                void verify();
              }}
            >
              <h1 className="text-[22px] font-bold leading-[1.7] text-ink">{t.codeTitle}</h1>
              <p className="mt-1 text-[15px] leading-7 text-muted-foreground">
                کد به شمارهٔ{" "}
                <bdi dir="ltr" className="font-bold text-ink">
                  {toFarsiDigits(phone)}
                </bdi>{" "}
                پیامک شد.
              </p>
              <div className="mt-5">
                <label htmlFor="pg-code" className="mb-2 block text-sm font-medium text-ink">
                  {t.code}
                </label>
                <input
                  ref={codeRef}
                  id="pg-code"
                  name="one-time-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  dir="ltr"
                  maxLength={otp.length + 4}
                  value={toFarsiDigits(code)}
                  aria-invalid={!!fieldErrors.code || undefined}
                  aria-describedby={fieldErrors.code ? "pg-code-err" : undefined}
                  onChange={(e) => {
                    const v = digitsOnly(e.target.value, otp.length);
                    setCode(v);
                    if (v.length === otp.length) void verify(v);
                  }}
                  className={cn(
                    inputClass(!!fieldErrors.code),
                    "h-16 text-center text-[28px] font-bold tracking-[0.5em] tabular-nums [direction:ltr]",
                  )}
                />
                {fieldErrors.code && (
                  <p id="pg-code-err" role="alert" className="mt-2 text-sm text-danger">
                    {fieldErrors.code}
                  </p>
                )}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                {wait > 0 ? (
                  <span className="text-sm leading-6 text-muted-foreground" aria-live="off">
                    {t.resendIn(wait)}
                  </span>
                ) : (
                  <button type="button" onClick={resend} disabled={busy} className="min-h-11 text-sm font-medium text-brand underline underline-offset-4 disabled:opacity-60">
                    {t.resend}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setStage("details");
                    setError(undefined);
                  }}
                  className="min-h-11 text-sm font-medium text-brand underline underline-offset-4"
                >
                  {t.editPhone}
                </button>
              </div>
              <button type="submit" hidden />
            </form>
          )}

          {stage === "building" && (
            <div role="status" aria-live="polite" className="py-6 text-center">
              <p className="text-xl font-bold leading-9 text-ink">{t.building}</p>
              <p className="mx-auto mt-2 max-w-[360px] text-[15px] leading-7 text-muted-foreground">{t.buildingLead}</p>
            </div>
          )}

          {error && (
            <p role="alert" className="mt-4 rounded-[10px] border border-danger/30 bg-danger/5 px-3 py-2.5 text-sm leading-7 text-danger">
              {error}
            </p>
          )}
        </div>
      </div>
    </WizardShell>
  );
}

function inputClass(invalid: boolean) {
  return cn(
    "block h-12 w-full rounded-[10px] border bg-surface px-3.5 text-base text-ink outline-none transition-[border-color,box-shadow]",
    "focus:border-brand focus:ring-3 focus:ring-brand/25",
    invalid ? "border-danger" : "border-border",
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactElement<{ "aria-invalid"?: boolean; "aria-describedby"?: string }> }) {
  const errId = `${id}-err`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {React.cloneElement(children, { "aria-invalid": error ? true : undefined, "aria-describedby": error ? errId : undefined })}
      {error && (
        <p id={errId} role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
