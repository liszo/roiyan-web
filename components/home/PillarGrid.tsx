"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PillarIcon } from "@/components/site/PillarIcon";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import type { PillarCopy } from "@/lib/copy/pillars";
import { pillarPath } from "@/lib/slugs";

// Six pillars as a bento grid of problems (build pack prompt 4.4). Desktop: a soft light follows the
// pointer across the grid; touch: press feedback. Each tile links to its pillar page.

export function PillarGrid({ pillars }: { pillars: PillarCopy[] }) {
  const grid = React.useRef<HTMLUListElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    for (const el of grid.current?.querySelectorAll<HTMLElement>(".tile-light") ?? []) {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    }
  };
  return (
    <ul ref={grid} onPointerMove={onMove} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {pillars.map((p, i) => (
        <li key={p.code} className={i === 0 ? "lg:row-span-2" : i === pillars.length - 1 ? "sm:col-span-2 lg:col-span-3" : undefined}>
          <Link
            href={pillarPath(p.slug)}
            className="tile-light group flex h-full min-h-40 flex-col justify-between gap-6 rounded-[16px] border border-border bg-surface p-5 transition-[border-color,box-shadow,transform] duration-200 hover:border-brand/40 hover:shadow-[0_12px_32px_-18px_rgb(11_72_70/0.35)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand active:scale-[0.99]"
          >
            <div className="flex items-start justify-between gap-3">
              <PillarIcon code={p.code} className={i === 0 ? "size-12" : "size-9"} />
              <span className="text-xs tabular-nums text-muted-foreground">{toFarsiDigits(String(i + 1).padStart(2, "0"))}</span>
            </div>
            <div>
              <p className={i === 0 ? "text-2xl font-bold leading-[1.6]" : "text-lg font-bold leading-8"}>{p.problem}</p>
              <p className="mt-1 text-[15px] leading-7 text-muted-foreground">{p.fix}</p>
              <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
                {p.name}
                <ArrowLeft aria-hidden className="size-4 transition-transform duration-200 group-hover:-translate-x-1" />
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
