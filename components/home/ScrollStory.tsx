"use client";

import * as React from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import "./home.css";

// "How it works" as a scroll story (MASTER_BRIEF §6 signature 2). Desktop/tablet: the funnel drawing stays
// in view (CSS sticky) while the three steps scroll past; ScrollTrigger maps scroll → story progress and the
// active step. Mobile: a plain vertical stack with in-view reveals, no pinning. Reduced motion: final state.
// The funnel is SVG (not WebGL): the 3D budget belongs to the hero.

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type Step = { id: string; title: string; text: string; figure: string; unit: string; caption: string };

export function ScrollStory({ steps }: { steps: Step[] }) {
  const root = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState(0);
  const [stage, setStage] = React.useState<"scan" | "leak" | "fix" | "result">("result");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)", mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)" }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        if (desktop) {
          setStage("scan");
          ScrollTrigger.create({
            trigger: root.current,
            start: "top 60%",
            end: "bottom 60%",
            scrub: true,
            onUpdate: (self) => {
              const p = self.progress;
              root.current?.style.setProperty("--story-p", p.toFixed(3));
              setActive(Math.min(steps.length - 1, Math.floor(p * steps.length)));
              setStage(p < 0.22 ? "scan" : p < 0.4 ? "leak" : p < 0.68 ? "fix" : "result");
            },
          });
        }
        // Each step settles in as it enters (both sizes).
        gsap.utils.toArray<HTMLElement>(".story-step").forEach((el) => {
          gsap.from(el, { opacity: 0, y: 28, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
        });
        return () => {
          setStage("result");
          setActive(0);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:gap-16">
      {/* Steps (reading side) */}
      <ol className="order-2 flex flex-col gap-6 md:order-1 md:gap-[30vh] md:py-[8vh]">
        {steps.map((s, i) => (
          <li key={s.id} className={cn("story-step border-t-2 pt-5 transition-colors duration-300", active === i ? "border-brand" : "border-border")}>
            <p className="flex items-baseline gap-3">
              <span className="text-4xl font-black leading-none text-brand">{["۱", "۲", "۳"][i]}</span>
              <span className="text-xl font-bold">{s.title}</span>
            </p>
            <p className="mt-3 max-w-[520px] text-base leading-[1.9] text-muted-foreground">{s.text}</p>
            <div className="mt-5 inline-flex items-end gap-3 rounded-[12px] border border-border bg-surface px-4 py-3">
              <span className="rounded-full border border-border px-2 text-xs font-bold leading-6 text-muted-foreground">مثال</span>
              <span className="text-4xl font-black leading-none tabular-nums text-ink">{s.figure}</span>
              <span className="pb-0.5 text-sm text-muted-foreground">{s.unit}</span>
            </div>
            <p className="mt-2 text-[13px] leading-6 text-muted-foreground">{s.caption}</p>
          </li>
        ))}
      </ol>

      {/* Funnel drawing (sticky on desktop) */}
      <div className="order-1 md:order-2">
        <div className="md:sticky md:top-[18vh]">
          <StoryFunnel stage={stage} />
          <p className="mt-3 text-center text-[13px] text-muted-foreground" aria-live="polite">
            {stage === "scan" ? "اسکن: کجا مشتری از دست می‌رود؟" : stage === "leak" ? "نشتی پیدا شد" : stage === "fix" ? "ترمیم: همان نشتی را می‌بندیم" : "نتیجه: مشتری‌ها در مسیر می‌مانند"}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Five rings narrowing downward; ring 3 has the gap. Stages switch with CSS transitions. */
function StoryFunnel({ stage }: { stage: "scan" | "leak" | "fix" | "result" }) {
  const rings = [
    { y: 40, rx: 150 },
    { y: 92, rx: 122 },
    { y: 144, rx: 96 },
    { y: 196, rx: 72 },
    { y: 248, rx: 50 },
  ];
  return (
    <svg viewBox="0 0 360 320" role="img" aria-label="قیف مشتری‌ها با یک نشتی" data-stage={stage} className="story-funnel mx-auto w-full max-w-[460px]">
      <rect x="0" y="0" width="360" height="320" rx="16" className="fill-[var(--night)]" />
      {rings.map((r, i) =>
        i === 2 ? (
          <g key={i}>
            {/* The leaking ring: an open arc on the front-left, and the patch that closes it. */}
            <path d={`M ${180 + r.rx * 0.5} ${r.y + 13} A ${r.rx} 15 0 1 1 ${180 - r.rx * 0.5} ${r.y + 13}`} className="sf-ring sf-gap-ring" />
            <path d={`M ${180 - r.rx * 0.5} ${r.y + 13} A ${r.rx} 15 0 0 0 ${180 + r.rx * 0.5} ${r.y + 13}`} className="sf-patch" pathLength={1} />
          </g>
        ) : (
          <ellipse key={i} cx="180" cy={r.y} rx={r.rx} ry={i === 0 ? 18 : 15} className="sf-ring" />
        ),
      )}
      {/* Customers flowing down */}
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} r="2.6" cx={180 + Math.sin(i * 1.7) * (70 - i * 3)} cy={30 + i * 17} className="sf-dot" style={{ ["--d" as string]: `${i * 0.18}s` }} />
      ))}
      {/* Escaping customers */}
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} r="2.6" cx={180} cy={160} className="sf-leak" style={{ ["--d" as string]: `${i * 0.45}s` }} />
      ))}
      <circle cx="180" cy="157" r="16" className="sf-glow" />
      {/* Scan line follows the scroll */}
      <line x1="20" x2="340" y1="0" y2="0" className="sf-scan" />
    </svg>
  );
}
