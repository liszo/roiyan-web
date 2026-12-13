"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { useQualityTier } from "@/lib/device/tier";
import type { HeroDriver } from "./HeroScene";
import { STAGES, type StageId } from "./timeline";
import "./hero.css";

// The hero's visual end (MASTER_BRIEF §8). Paint order: the static poster (sealed funnel) paints with the
// page; the WebGL scene is fetched only after first paint, on an idle moment, while the hero is in view,
// and only for 'low'/'high' tiers. It pauses off-screen; the tab being hidden stops animation frames anyway.

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => null });

export function HeroStage({ posterSrc, className }: { posterSrc: string; className?: string }) {
  const tier = useQualityTier();
  const box = React.useRef<HTMLDivElement>(null);
  const driver = React.useRef<HeroDriver>({ scrolled: false, scroll: 0, pointer: null });
  const [inView, setInView] = React.useState(false);
  const [mount, setMount] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const [stage, setStage] = React.useState<StageId>("result");

  // In view → may mount and run; out of view → pause.
  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mount on an idle moment after first paint, once a non-static tier is known.
  React.useEffect(() => {
    if (tier === "static" || !inView || mount) return;
    const id =
      "requestIdleCallback" in window ? window.requestIdleCallback(() => setMount(true), { timeout: 2000 }) : globalThis.setTimeout(() => setMount(true), 400);
    return () => ("cancelIdleCallback" in window ? window.cancelIdleCallback(id as number) : clearTimeout(id as number));
  }, [tier, inView, mount]);

  // Scroll drives the story (0 = scanning, 1 = sealed); pointer adds parallax on desktop.
  React.useEffect(() => {
    const el = box.current;
    if (!el || !mount) return;
    const section = el.closest("section") ?? el;
    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const d = driver.current;
      d.scrolled = window.scrollY > 8;
      d.scroll = Math.min(1, Math.max(0, -rect.top / (rect.height * 0.6)));
    };
    const fine = window.matchMedia("(pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      driver.current.pointer = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, [mount]);

  const live = mount && ready;

  return (
    <div ref={box} className={cn("hero-stage relative aspect-square w-full", className)}>
      {/* Poster: the sealed state, rendered from the same scene (scripts/make-hero-poster.mjs). */}
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative, sized box, must not compete with the H1 for LCP priority */}
      <img
        src={posterSrc}
        alt=""
        aria-hidden
        width={900}
        height={900}
        decoding="async"
        className={cn("absolute inset-0 size-full object-contain transition-opacity duration-700", live ? "opacity-0" : "opacity-100")}
      />
      {/* Static tier: a CSS scan sweep over the poster so it still reads as "scanning". */}
      {!live && <span aria-hidden className="hero-css-scan" />}
      {mount && tier !== "static" && (
        <div className={cn("absolute inset-0 transition-opacity duration-700", live ? "opacity-100" : "opacity-0")}>
          <HeroScene tier={tier} running={inView} driver={driver} onStage={setStage} onReady={() => setReady(true)} />
        </div>
      )}
      {/* HTML labels follow the story; screen readers get one sentence instead. */}
      <p className="sr-only">تصویر: قیفی از مشتری‌ها که یک حلقه‌اش نشتی دارد؛ نشتی پیدا و ترمیم می‌شود.</p>
      <ol aria-hidden className="absolute inset-x-0 bottom-0 flex justify-center gap-1.5 text-[12px] font-medium">
        {STAGES.map((s) => {
          const on = live ? s.id === stage : s.id === "result";
          return (
            <li
              key={s.id}
              className={cn(
                "rounded-full border px-2.5 py-1 transition-colors duration-300",
                on
                  ? s.id === "leak"
                    ? "border-action/70 bg-action/15 text-[#ffd59c]"
                    : "border-[#8fe3dc]/60 bg-[#8fe3dc]/15 text-[#bff3ee]"
                  : "border-white/10 text-white/45",
              )}
            >
              {s.label}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
