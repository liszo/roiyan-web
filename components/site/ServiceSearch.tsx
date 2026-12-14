"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { track } from "@/lib/analytics";
import { buildIndex, search, type SearchEntry } from "@/lib/search";
import { cn } from "@/lib/utils";

// Search field for services (menu and archive): a WAI-ARIA combobox. Type → results; ↑/↓ choose;
// Enter opens; Esc clears. Persian-normalizing (lib/search.ts). Results are plain links (work without JS keys).

export function ServiceSearch({
  entries,
  tone = "night",
  autoFocus = false,
  onQueryChange,
  className,
  id = "svc-search",
}: {
  entries: SearchEntry[];
  tone?: "night" | "paper";
  autoFocus?: boolean;
  onQueryChange?: (q: string) => void;
  className?: string;
  id?: string;
}) {
  const router = useRouter();
  const index = React.useMemo(() => buildIndex(entries), [entries]);
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const results = React.useMemo(() => search(index, q), [index, q]);
  const night = tone === "night";

  const change = (v: string) => {
    setQ(v);
    setActive(0);
    onQueryChange?.(v);
  };
  const open = (r: SearchEntry) => {
    track("service_search", { q_len: q.length, kind: r.kind, href: r.href });
    router.push(r.href);
  };
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && results.length) {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp" && results.length) {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      open(results[active]);
    } else if (e.key === "Escape" && q) {
      e.stopPropagation();
      change("");
    }
  };

  return (
    <div className={className}>
      <div
        className={cn(
          "flex min-h-12 items-center gap-2 rounded-[10px] border px-3 focus-within:outline-3 focus-within:outline-offset-0",
          night ? "border-white/20 bg-white/[0.06] focus-within:outline-[#8fe3dc]" : "border-border bg-surface focus-within:outline-brand",
        )}
      >
        <Search aria-hidden className={cn("size-5 shrink-0", night ? "text-white/60" : "text-muted-foreground")} />
        <input
          id={id}
          type="text"
          inputMode="search"
          role="combobox"
          aria-expanded={Boolean(q)}
          aria-controls={`${id}-list`}
          aria-activedescendant={results[active] ? `${id}-opt-${active}` : undefined}
          aria-autocomplete="list"
          aria-label="جست‌وجوی خدمت"
          autoComplete="off"
          enterKeyHint="go"
          autoFocus={autoFocus}
          value={q}
          onChange={(e) => change(e.target.value)}
          onKeyDown={onKey}
          placeholder="جست‌وجو: طراحی سایت، سئو، نوبت‌دهی…"
          className={cn("h-11 w-full bg-transparent text-base outline-none", night ? "placeholder:text-white/50" : "placeholder:text-muted-foreground")}
        />
        {q && (
          <button type="button" aria-label="پاک کردن جست‌وجو" onClick={() => change("")} className="flex size-9 items-center justify-center rounded-full hover:bg-white/10">
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>
      {q && (
        <ul id={`${id}-list`} role="listbox" aria-label="نتیجه‌های جست‌وجو" className="mt-2">
          {results.map((r, i) => (
            <li key={r.href} id={`${id}-opt-${i}`} role="option" aria-selected={i === active}>
              <Link
                href={r.href}
                onClick={() => track("service_search", { q_len: q.length, kind: r.kind, href: r.href })}
                onPointerEnter={() => setActive(i)}
                className={cn(
                  "flex min-h-12 flex-col justify-center rounded-[10px] px-3 py-2",
                  i === active && (night ? "bg-white/[0.08]" : "bg-brand-tint"),
                )}
              >
                <span className="font-bold leading-7">{r.title}</span>
                <span className={cn("text-[13px] leading-6", night ? "text-white/60" : "text-muted-foreground")}>
                  {r.kind === "service" ? `خدمت · ${r.hint}` : r.hint}
                </span>
              </Link>
            </li>
          ))}
          {!results.length && (
            <li role="option" aria-selected="false" aria-disabled="true" className={cn("px-3 py-3 text-[15px]", night ? "text-white/70" : "text-muted-foreground")}>
              چیزی پیدا نشد. <Link href="/tashkhis" className="font-bold underline underline-offset-4">تشخیص رایگان</Link> می‌گوید چه لازم دارید.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
