"use client";

import * as React from "react";

// Quality tier for heavy visuals (MASTER_BRIEF §8, CLAUDE.md rule 7). Decides whether a 3D scene mounts:
//  'static' → poster only (reduced motion, Save-Data, 2g/3g, ≤ 2 GB memory, ≤ 2 cores, or a slow FPS probe)
//  'low'    → DPR 1, fewer particles, no post-processing (phones, ≤ 4 GB / ≤ 4 cores)
//  'high'   → DPR ≤ 1.5, full scene
// Server render and the first client render always say 'static', so the poster is what paints first.

export type QualityTier = "static" | "low" | "high";

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

export function detectTier(): QualityTier {
  if (typeof window === "undefined") return "static";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "static";
  const nav = navigator as Navigator & { connection?: NetworkInformation; deviceMemory?: number };
  const conn = nav.connection;
  if (conn?.saveData) return "static";
  if (conn?.effectiveType && /(^|-)?(slow-2g|2g|3g)$/.test(conn.effectiveType)) return "static";
  const memory = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 4;
  if (memory <= 2 || cores <= 2) return "static";
  const coarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  if (coarse || memory <= 4 || cores <= 4) return "low";
  return "high";
}

/** Measures ~1 s of animation frames; below ~40 fps the device gets the poster. */
export function probeFps(ms = 1000): Promise<number> {
  return new Promise((resolve) => {
    let frames = 0;
    const start = performance.now();
    const tick = (now: number) => {
      frames++;
      if (now - start < ms) requestAnimationFrame(tick);
      else resolve((frames * 1000) / (now - start));
    };
    requestAnimationFrame(tick);
  });
}

/** The visitor's tier, settled after first paint and an FPS probe. Starts at 'static'. */
export function useQualityTier(): QualityTier {
  const [tier, setTier] = React.useState<QualityTier>("static");
  React.useEffect(() => {
    // QA override: ?tier=static|low|high (e.g. to see the live scene on a slow test machine).
    const forced = new URLSearchParams(window.location.search).get("tier");
    if (forced === "static" || forced === "low" || forced === "high") {
      // Deferred like the detected tier, so the poster still paints first.
      const id = globalThis.setTimeout(() => setTier(forced), 0);
      return () => clearTimeout(id);
    }
    const initial = detectTier();
    if (initial === "static") return;
    let cancelled = false;
    const idle = (cb: () => void) =>
      "requestIdleCallback" in window ? window.requestIdleCallback(cb, { timeout: 1500 }) : globalThis.setTimeout(cb, 300);
    idle(() => {
      void probeFps().then((fps) => {
        if (!cancelled) setTier(fps < 40 ? "static" : initial);
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return tier;
}

/** true when the visitor asked for less motion. false on the server (CSS handles the first paint). */
export function useReducedMotionSafe(): boolean {
  return React.useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}
