"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { saveAnswers } from "@/app/(flow)/tashkhis/actions";
import {
  cleanForGroup,
  copy,
  isAnswered,
  pathFor,
  progressOf,
  screenFor,
  screenOf,
  withRoleDefaults,
  type Answers,
  type Group,
  type OrgAnswers,
  type StepId,
  type WizardConfig,
} from "@/lib/wizard/flow";
import { ChipQuestion, OptionCards } from "./OptionCards";
import { PhoneGate } from "./PhoneGate";
import { Question, WizardShell } from "./WizardShell";
import "./wizard.css";

// The 9-screen diagnostic (file 20 §3) on one route. One question per screen, answered by tapping;
// back never loses answers; every screen is saved to the API in the background (drop-off is measured there).
// Single-choice screens with one question move on by themselves after a short beat [Draft — guide 24 §3.2].

const AUTO_ADVANCE_MS = 260;

export function Wizard({
  config,
  initialAnswers,
  initialStep,
  utm,
}: {
  config: WizardConfig;
  initialAnswers: Answers;
  initialStep: StepId;
  utm?: Record<string, string>;
}) {
  const [answers, setAnswers] = React.useState<Answers>(initialAnswers);
  const [step, setStep] = React.useState<StepId>(initialStep);
  const [dir, setDir] = React.useState<"next" | "back">("next");
  const [pickError, setPickError] = React.useState(false);
  const [saveError, setSaveError] = React.useState(false);
  const advanceTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const utmSent = React.useRef(false);

  React.useEffect(() => () => clearTimeout(advanceTimer.current), []);

  const path = pathFor(answers.group);
  const { n, total } = progressOf(step, answers.group);
  const screen = screenFor(step, answers, config);
  const hintId = React.useId();

  function persist(at: StepId, a: Answers) {
    const first = !utmSent.current;
    utmSent.current = true;
    if (first) track("wizard_started", { group: a.group });
    track("screen_completed", { screen: screenOf[at], step: at, group: a.group });
    if (at === "group") track("track_chosen", { group: a.group, track: a.group === "G2" ? "org" : "sb" });
    if (at === "group") track("group_chosen", { group: a.group });
    if (at === "role") track("role_chosen", { group: a.group, role: a.role });
    void saveAnswers(screenOf[at], a, first ? utm : undefined).then((r) => setSaveError(!r.ok));
  }

  function go(next: StepId, a: Answers, direction: "next" | "back") {
    clearTimeout(advanceTimer.current);
    setDir(direction);
    setPickError(false);
    setStep(next);
    setAnswers(next === "goals" ? withRoleDefaults(a, config) : a);
    window.scrollTo({ top: 0 });
  }

  function next(a: Answers = answers) {
    if (!isAnswered(step, a)) {
      setPickError(true);
      return;
    }
    const p = pathFor(a.group);
    const target = p[p.indexOf(step) + 1];
    if (step !== "insight") persist(step, a);
    if (target) go(target, a, "next");
  }

  function back() {
    const i = path.indexOf(step);
    if (i > 0) go(path[i - 1], answers, "back");
  }

  function update(patch: Answers, autoAdvance = false) {
    let a = { ...answers, ...patch };
    if (patch.group) a = cleanForGroup(a, answers.group);
    setAnswers(a);
    setPickError(false);
    if (autoAdvance) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = setTimeout(() => next(a), AUTO_ADVANCE_MS);
    }
  }

  if (screen.kind === "phone") {
    return <PhoneGate answers={answers} otp={config.otp} n={n} total={total} onBack={back} />;
  }

  const isLast = step === "budget";
  const footer = (
    <div className="flex flex-col gap-2">
      {pickError && (
        <p role="alert" className="text-center text-sm leading-6 text-warning">
          {copy.pickOne}
        </p>
      )}
      <Button variant={isLast ? "action" : "brand"} block onClick={() => next()}>
        {isLast ? copy.build : copy.next}
      </Button>
    </div>
  );

  return (
    <WizardShell n={n} total={total} onBack={path.indexOf(step) > 0 ? back : undefined} backHref={path.indexOf(step) === 0 ? "/" : undefined} footer={footer}>
      <div key={step} className="wz-screen" data-dir={dir}>
        {saveError && (
          <p role="status" className="mb-4 rounded-[10px] border border-warning/30 bg-[#fdf4e8] px-3 py-2 text-sm leading-7 text-warning">
            {copy.saveFailed}
          </p>
        )}

        {screen.kind === "single" && (
          <>
            <Question hint={screen.hint} hintId={hintId}>
              {screen.question}
            </Question>
            <OptionCards
              name={screen.field}
              options={screen.options}
              columns={screen.columns}
              describedBy={screen.hint ? hintId : undefined}
              value={answers[screen.field] ? [answers[screen.field] as string] : []}
              onChange={([v]) => update({ [screen.field]: v as Group } as Answers, true)}
            />
          </>
        )}

        {screen.kind === "multi" && (
          <>
            <Question hint={screen.hint} hintId={hintId}>
              {screen.question}
            </Question>
            <OptionCards
              name={screen.field}
              multiple
              max={screen.max}
              limitMessage={copy.limitReached}
              options={screen.options}
              describedBy={screen.hint ? hintId : undefined}
              value={answers[screen.field] ?? []}
              onChange={(v) => update({ [screen.field]: v } as Answers)}
            />
          </>
        )}

        {screen.kind === "groups" && (
          <div className="flex flex-col gap-7">
            {screen.questions.map((q, i) => {
              const value =
                screen.field === "org"
                  ? orgValue(answers.org, q.key as keyof OrgAnswers)
                  : (answers[q.key as "budget" | "start" | "city"] as string | undefined);
              return (
                <div key={q.key} className={i > 0 ? "border-t border-border pt-6" : undefined}>
                  {i === 0 && <h1 className="sr-only">{q.question}</h1>}
                  <ChipQuestion
                    name={q.key}
                    question={q.question}
                    hint={q.hint}
                    options={q.options}
                    value={value}
                    onChange={(v) =>
                      screen.field === "org"
                        ? update({ org: { ...answers.org, [q.key]: q.key === "invoice" ? v === "yes" : v } as OrgAnswers })
                        : update({ [q.key]: v } as Answers)
                    }
                  />
                </div>
              );
            })}
          </div>
        )}

        {screen.kind === "insight" && (
          <div className="flex min-h-[50dvh] flex-col justify-center">
            <figure className="relative rounded-[12px] border border-border bg-surface p-6 ps-8">
              <span aria-hidden className="wz-insight-rule absolute inset-y-6 start-4 w-[3px] rounded-full bg-brand" />
              <h1 tabIndex={-1} className="text-xl font-bold leading-[1.9] text-ink outline-none">
                {screen.text}
              </h1>
            </figure>
          </div>
        )}
      </div>
    </WizardShell>
  );
}

function orgValue(org: OrgAnswers | undefined, key: keyof OrgAnswers): string | undefined {
  const v = org?.[key];
  if (key === "invoice") return v === undefined ? undefined : v ? "yes" : "no";
  return v as string | undefined;
}
