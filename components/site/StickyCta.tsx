"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { cta } from "@/lib/copy/site";

// Mobile sticky CTA (build pack prompt 3.4): appears after the first screen, hides while the page's own
// CTA band or the footer is on screen (`[data-cta-zone]`), so there is only ever one bar. ≥ 44 px, safe area.

export function StickyCta() {
  const [past, setPast] = React.useState(false);
  const [nearCta, setNearCta] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const zones = document.querySelectorAll("[data-cta-zone]");
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target);
        else seen.delete(e.target);
      }
      setNearCta(seen.size > 0);
    });
    zones.forEach((z) => io.observe(z));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  const show = past && !nearCta;
  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-[transform,opacity] duration-300 ease-out md:hidden",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0",
      )}
    >
      <Button variant="action" block href="/tashkhis">
        {cta.start}
      </Button>
    </div>
  );
}
