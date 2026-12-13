import { cn } from "@/lib/utils";
import "./night.css";

// Six line icons, one per pillar (GA SY AU DS PM VB). Our own drawings; they draw in once and again
// when their card is hovered or focused. Decorative: the card's text names the pillar.

const paths: Record<string, React.ReactNode> = {
  // GA — growth analysis: a magnifier over a rising line
  GA: (
    <>
      <polyline points="4,26 11,19 16,22 24,12" />
      <circle cx="22" cy="21" r="6" />
      <line x1="26.5" y1="25.5" x2="30" y2="29" />
    </>
  ),
  // SY — systems: three linked boxes
  SY: (
    <>
      <rect x="4" y="5" width="9" height="8" rx="2" />
      <rect x="19" y="5" width="9" height="8" rx="2" />
      <rect x="11.5" y="20" width="9" height="8" rx="2" />
      <path d="M13 9h6M8.5 13v4h7.5v3M23.5 13v4H16" />
    </>
  ),
  // AU — automation: a loop arrow around a spark
  AU: (
    <>
      <path d="M26 12a10 10 0 1 0 1 8" />
      <polyline points="27,6 26.5,12 20.5,11.5" />
      <path d="M16 11l-2.5 5h5L16 21" />
    </>
  ),
  // DS — digital: a phone with a calendar grid
  DS: (
    <>
      <rect x="9" y="3" width="14" height="26" rx="3" />
      <line x1="13" y1="25" x2="19" y2="25" />
      <path d="M12 9h8M12 13h3M17 13h3M12 17h3M17 17h3" />
    </>
  ),
  // PM — marketing: a funnel with one dot flowing out the bottom
  PM: (
    <>
      <path d="M4 6h24l-9 11v8l-6 3V17z" />
      <circle cx="16" cy="30" r="1.2" />
    </>
  ),
  // VB — visibility: a map pin with a signal
  VB: (
    <>
      <path d="M16 29s-8-8-8-14a8 8 0 0 1 16 0c0 6-8 14-8 14z" />
      <circle cx="16" cy="15" r="3" />
    </>
  ),
};

export function PillarIcon({ code, className, animate = true }: { code: string; className?: string; animate?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-animate={animate ? "" : undefined}
      className={cn("pi-draw size-9 text-brand", className)}
    >
      {paths[code] ?? null}
    </svg>
  );
}
