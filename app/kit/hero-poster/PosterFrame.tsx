"use client";

import * as React from "react";
import HeroScene, { type HeroDriver } from "@/components/effects/hero/HeroScene";

export function PosterFrame() {
  const driver = React.useRef<HeroDriver>({ scrolled: true, scroll: 1, pointer: null });
  const [ready, setReady] = React.useState(false);
  // ?p=0.45 renders another frame of the story (for checking); the poster itself is p = 1.
  const [p] = React.useState(() => (typeof window === "undefined" ? 1 : Number(new URLSearchParams(window.location.search).get("p") ?? 1)));
  return (
    <div id="poster" data-ready={ready ? "" : undefined} style={{ width: 450, height: 450 }}>
      <HeroScene tier="high" running driver={driver} freeze={{ p, time: 6.5 }} onReady={() => setTimeout(() => setReady(true), 600)} />
    </div>
  );
}
