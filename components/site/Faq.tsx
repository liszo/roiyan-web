import { indexLabel } from "./Section";
import "./site.css";

// FAQ (kit #05): native <details> (keyboard, screen readers and find-in-page work without JS).
// `name` makes it an exclusive accordion in browsers that support it.

export function Faq({ items, name = "faq" }: { items: { q: string; a: string }[]; name?: string }) {
  return (
    <div>
      {items.map((item, i) => (
        <details key={item.q} name={name} className="site-faq group border-t border-border last:border-b">
          <summary className="grid min-h-14 cursor-pointer list-none grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-md py-3 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand md:grid-cols-[3rem_1fr_auto]">
            <span className="text-sm tabular-nums text-brand">{indexLabel(i + 1)}</span>
            <span className="text-base font-bold leading-8">{item.q}</span>
            <span aria-hidden className="flex size-8 items-center justify-center rounded-full border border-border text-lg leading-none text-brand transition-transform duration-200 group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="site-faq-answer pb-5 ps-11 text-base leading-[1.9] text-muted-foreground md:ps-[3.75rem]">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
