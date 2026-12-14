"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { cta, groups, nav } from "@/lib/copy/site";
import { pillarCopy, type PillarCopy } from "@/lib/copy/pillars";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { pillarPath, servicePathByPillarCode } from "@/lib/slugs";
import { FamilyIcon } from "./FamilyIcon";
import { familyPath, searchEntries, type MenuData } from "./menu-data";
import { PillarIcon } from "./PillarIcon";
import { ServiceSearch } from "./ServiceSearch";
import "./night.css";

// Marketing navbar (build pack prompt 3 + fix pack C §3). Sits over the NIGHT hero, turns into teal glass after 24 px.
// «خدمات» opens a two-pane mega-menu: the six pillars (as problems) on the start side; the popular services
// of the hovered/focused pillar on the other; a Persian search above both. «راه‌حل‌ها» lists the four buyers.
// Hover opens on fine pointers; click/tap and keyboard always work (↑/↓ inside a pane, ←/→ between panes);
// Esc and outside clicks close. Mobile: full-screen sheet with search, an accordion per pillar and the CTA pinned.
// `menu` comes from the API (popular services + service names); without it the menu shows the pillars only.

type MenuId = "services" | "groups" | null;

const focusRing = "focus-visible:outline-3 focus-visible:outline-[#8fe3dc]";

/** Reads the current path (needs a Suspense boundary on dynamic routes; see the (site) layout). */
export function Navbar({ phone, menu }: { phone?: string; menu?: Promise<MenuData | undefined> }) {
  return <NavbarView phone={phone} menu={menu} pathname={usePathname()} />;
}

/** The same bar without the current path or API data: the Suspense fallback while the page streams. */
export function NavbarStatic({ phone }: { phone?: string }) {
  return <NavbarView phone={phone} pathname="" />;
}

/** What the services pane lists for one pillar: its popular services, topped up with catalog services. */
function paneItems(p: PillarCopy, menu?: MenuData) {
  const families = (menu?.families ?? []).filter((f) => f.pillarCode === p.code).slice(0, 6);
  const extra = families.length >= 3 ? [] : (menu?.services ?? []).filter((s) => s.pillarCode === p.code).slice(0, 4 - families.length);
  return { families, extra };
}

function NavbarView({ phone, pathname, menu: menuPromise }: { phone?: string; pathname: string; menu?: Promise<MenuData | undefined> }) {
  // Menu data arrives after the bar is on screen; it updates the open menu in place (no remount, so an open
  // menu and a half-typed search stay as they are).
  const [menu, setMenu] = React.useState<MenuData | undefined>(undefined);
  React.useEffect(() => {
    let live = true;
    // Promise.resolve: what the server sends is a thenable whose .then() doesn't return a promise.
    if (menuPromise)
      Promise.resolve(menuPromise)
        .then((m) => {
          if (live) setMenu(m);
        })
        .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [menuPromise]);
  const entries = React.useMemo(() => searchEntries(menu), [menu]);
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState<MenuId>(null);
  const [sheet, setSheet] = React.useState(false);
  const [activePillar, setActivePillar] = React.useState(pillarCopy[0].code);
  const [searching, setSearching] = React.useState(false);
  const [sheetSearching, setSheetSearching] = React.useState(false);
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const barRef = React.useRef<HTMLElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const pillarPaneRef = React.useRef<HTMLUListElement>(null);
  const servicePaneRef = React.useRef<HTMLDivElement>(null);
  const hoverTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close everything on navigation (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = React.useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(null);
    setSheet(false);
    setSearching(false);
    setSheetSearching(false);
  }

  // Esc and outside click close the desktop menus.
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const onDown = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // Mobile sheet: scroll lock, Esc, focus trap.
  React.useEffect(() => {
    if (!sheet) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const el = sheetRef.current;
    el?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheet(false);
      if (e.key !== "Tab" || !el) return;
      const items = [...el.querySelectorAll<HTMLElement>("a,button,input")];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [sheet]);

  const hoverOpen = (id: MenuId) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpen(id), 80);
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpen(null), 180);
  };

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // Keyboard between panes (RTL: the pillar pane is on the right; ← moves into the services pane).
  const links = (el: HTMLElement | null) => [...(el?.querySelectorAll<HTMLElement>("a") ?? [])];
  const moveWithin = (el: HTMLElement | null, dir: 1 | -1) => {
    const list = links(el);
    const i = list.indexOf(document.activeElement as HTMLElement);
    list[(i + dir + list.length) % list.length]?.focus();
  };
  const onPillarKeys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      moveWithin(pillarPaneRef.current, e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      links(servicePaneRef.current)[0]?.focus();
    }
  };
  const onServiceKeys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      moveWithin(servicePaneRef.current, e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      const i = pillarCopy.findIndex((p) => p.code === activePillar);
      links(pillarPaneRef.current)[i]?.focus();
    }
  };

  const current = pillarCopy.find((p) => p.code === activePillar) ?? pillarCopy[0];
  const pane = paneItems(current, menu);

  return (
    <header
      ref={barRef}
      className={cn(
        "sticky top-0 z-40 text-white transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled || open
          ? "bg-night/80 shadow-[0_1px_0_rgb(255_255_255/0.08),0_12px_32px_-18px_rgb(0_0_0/0.6)] supports-[backdrop-filter]:bg-night/60 supports-[backdrop-filter]:backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 md:px-8">
        <Link href="/" className="flex min-h-11 shrink-0 items-baseline gap-2 rounded-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#8fe3dc]">
          <span className="text-2xl font-black tracking-normal">رویان</span>
          <span className="hidden text-[13px] text-white/60 xl:inline">تشخیص و رشد کسب‌وکار</span>
        </Link>

        <nav aria-label="منوی اصلی" className="hidden flex-1 justify-center lg:flex">
          <ul className="flex items-center gap-1">
            {nav.map((item) => {
              const menuId: MenuId = "mega" in item ? "services" : "groups" in item ? "groups" : null;
              if (menuId) {
                const isOpen = open === menuId;
                return (
                  <li key={item.href} onPointerEnter={hoverOpen(menuId)} onPointerLeave={hoverClose}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`menu-${menuId}`}
                      onClick={() => setOpen(isOpen ? null : menuId)}
                      className={cn(
                        "flex min-h-11 items-center gap-1 rounded-full px-3.5 text-[15px] font-medium transition-colors hover:bg-white/10",
                        focusRing,
                        (isOpen || active(item.href)) && "bg-white/10",
                      )}
                    >
                      {item.label}
                      <ChevronDown aria-hidden className={cn("size-4 transition-transform", isOpen && "rotate-180")} />
                    </button>
                  </li>
                );
              }
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active(item.href) ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-full px-3.5 text-[15px] font-medium transition-colors hover:bg-white/10",
                      focusRing,
                      active(item.href) && "bg-white/10",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-2 lg:ms-0">
          <Button variant="action" size="sm" href="/tashkhis" className="hidden sm:inline-flex">
            {cta.start}
          </Button>
          <button
            type="button"
            aria-label="باز کردن منو"
            aria-expanded={sheet}
            aria-controls="mobile-sheet"
            onClick={() => setSheet(true)}
            className={cn("flex size-11 items-center justify-center rounded-full hover:bg-white/10 lg:hidden", focusRing)}
          >
            <Menu className="size-6" />
          </button>
        </div>
      </div>

      {/* Desktop mega-menu: search + pillars pane + popular services pane */}
      <div
        id="menu-services"
        hidden={open !== "services"}
        onPointerEnter={hoverOpen("services")}
        onPointerLeave={hoverClose}
        className="absolute inset-x-0 top-full hidden border-t border-white/10 bg-night shadow-2xl lg:block"
      >
        <div className="mx-auto max-w-[1200px] px-8 pt-5">
          <ServiceSearch entries={entries} id="menu-search" onQueryChange={(v) => setSearching(Boolean(v.trim()))} className="max-w-[720px]" />
        </div>
        {!searching && (
          <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-6 px-8 py-5">
            <ul ref={pillarPaneRef} aria-label="بخش‌های خدمات" onKeyDown={onPillarKeys} className="flex flex-col gap-1 border-e border-white/10 pe-6">
              {pillarCopy.map((p) => (
                <li key={p.code}>
                  <Link
                    href={pillarPath(p.slug)}
                    onPointerEnter={() => setActivePillar(p.code)}
                    onFocus={() => setActivePillar(p.code)}
                    aria-describedby={p.code === activePillar ? "menu-pane-title" : undefined}
                    className={cn(
                      "group flex items-center gap-3 rounded-[12px] px-3 py-2.5 transition-colors hover:bg-white/[0.06]",
                      focusRing,
                      p.code === activePillar && "bg-white/[0.08]",
                    )}
                  >
                    <PillarIcon code={p.code} className="size-7 shrink-0 text-[#8fe3dc]" animate={false} />
                    <span className="min-w-0">
                      <span className="block text-[15px] font-bold leading-7">{p.problem}</span>
                      <span className="block text-[13px] leading-6 text-white/60">{p.name}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div ref={servicePaneRef} onKeyDown={onServiceKeys} aria-live="polite">
              <p id="menu-pane-title" className="mb-3 text-[13px] text-white/60">
                خدمات پرطرفدار · {current.name}
              </p>
              {pane.families.length || pane.extra.length ? (
                <ul className="grid grid-cols-2 gap-2">
                  {pane.families.map((f) => (
                    <li key={f.slug}>
                      <Link href={familyPath(f.slug)} className={cn("flex h-full gap-3 rounded-[12px] p-3 transition-colors hover:bg-white/[0.06]", focusRing)}>
                        <FamilyIcon name={f.icon} className="mt-1 size-5 shrink-0 text-[#8fe3dc]" />
                        <span>
                          <span className="block font-bold leading-7">{f.label}</span>
                          <span className="line-clamp-2 block text-[13px] leading-6 text-white/65">{f.outcome}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                  {pane.extra.map((s) => (
                    <li key={s.code}>
                      <Link href={servicePathByPillarCode(s.pillarCode, s.code)} className={cn("flex h-full items-center rounded-[12px] p-3 transition-colors hover:bg-white/[0.06]", focusRing)}>
                        <span className="font-medium leading-7">{s.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="max-w-[46ch] leading-8 text-white/75">{current.fix}</p>
              )}
              <Link href={pillarPath(current.slug)} className={cn("mt-4 inline-flex min-h-11 items-center font-medium text-[#8fe3dc] underline-offset-4 hover:underline", focusRing)}>
                همهٔ خدمات {current.name} ←
              </Link>
            </div>
          </div>
        )}
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between px-8 py-3 text-sm">
            <Link href="/khadamat" className="font-medium text-[#8fe3dc] underline-offset-4 hover:underline">
              همهٔ خدمات و قیمت‌ها ←
            </Link>
            <span className="text-white/60">مطمئن نیستید از کجا شروع کنید؟ تشخیص رایگان کمک می‌کند.</span>
          </div>
        </div>
      </div>

      {/* Desktop: the four buyer groups */}
      <div
        id="menu-groups"
        hidden={open !== "groups"}
        onPointerEnter={hoverOpen("groups")}
        onPointerLeave={hoverClose}
        className="absolute inset-x-0 top-full hidden border-t border-white/10 bg-night shadow-2xl lg:block"
      >
        <ul className="mx-auto grid max-w-[1200px] grid-cols-4 gap-2 px-8 py-6">
          {groups.map((g) => (
            <li key={g.code}>
              <Link href={g.href} className={cn("block rounded-[12px] p-4 transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06]", focusRing)}>
                <span className="block text-base font-bold leading-7">{g.label}</span>
                <span className="block text-[13px] leading-6 text-white/65">{g.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Mobile sheet */}
      {sheet && (
        <div id="mobile-sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-label="منو" className="night fixed inset-0 z-50 flex flex-col lg:hidden" data-aurora="">
          <div className="flex h-16 items-center justify-between px-4">
            <span className="text-2xl font-black">رویان</span>
            <button
              type="button"
              aria-label="بستن منو"
              onClick={() => setSheet(false)}
              className={cn("flex size-11 items-center justify-center rounded-full hover:bg-white/10", focusRing)}
            >
              <X className="size-6" />
            </button>
          </div>
          <nav aria-label="منوی موبایل" className="flex-1 overflow-y-auto px-4 pb-6">
            <ServiceSearch entries={entries} id="sheet-search" onQueryChange={(v) => setSheetSearching(Boolean(v.trim()))} />
            {!sheetSearching && (
              <>
                <p className="mt-5 text-[13px] text-white/60">خدمات، بر اساس مشکل</p>
                <ul className="mt-2 flex flex-col gap-1">
                  {pillarCopy.map((p, i) => {
                    const isOpen = expanded === p.code;
                    const items = paneItems(p, menu);
                    return (
                      <li key={p.code} className="sheet-item" style={{ ["--i" as string]: i }}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`acc-${p.code}`}
                          onClick={() => setExpanded(isOpen ? null : p.code)}
                          className={cn("flex min-h-12 w-full items-center gap-3 rounded-[12px] px-2 text-start text-[17px] font-medium hover:bg-white/[0.06]", focusRing)}
                        >
                          <PillarIcon code={p.code} className="size-6 shrink-0 text-[#8fe3dc]" animate={false} />
                          <span className="flex-1">{p.problem}</span>
                          <ChevronDown aria-hidden className={cn("size-5 shrink-0 text-white/60 transition-transform", isOpen && "rotate-180")} />
                        </button>
                        {isOpen && (
                          <ul id={`acc-${p.code}`} className="mb-2 ms-11 border-s border-white/15 ps-3">
                            {items.families.map((f) => (
                              <li key={f.slug}>
                                <Link href={familyPath(f.slug)} className="flex min-h-12 items-center gap-2 text-[16px]">
                                  <FamilyIcon name={f.icon} className="size-4 shrink-0 text-[#8fe3dc]" />
                                  {f.label}
                                </Link>
                              </li>
                            ))}
                            {items.extra.map((s) => (
                              <li key={s.code}>
                                <Link href={servicePathByPillarCode(s.pillarCode, s.code)} className="flex min-h-12 items-center text-[16px]">
                                  {s.name}
                                </Link>
                              </li>
                            ))}
                            <li>
                              <Link href={pillarPath(p.slug)} className="flex min-h-12 items-center text-[15px] font-bold text-[#8fe3dc]">
                                همهٔ خدمات این دسته ←
                              </Link>
                            </li>
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <Link href="/khadamat" className="mt-2 flex min-h-12 items-center px-2 text-[15px] font-bold text-[#8fe3dc]">
                  همهٔ خدمات و قیمت‌ها ←
                </Link>
                <p className="mt-5 text-[13px] text-white/60">برای چه کسی</p>
                <ul className="mt-2 grid grid-cols-2 gap-2">
                  {groups.map((g) => (
                    <li key={g.code}>
                      <Link href={g.href} className="flex min-h-12 items-center rounded-[12px] border border-white/15 px-3 text-[15px] font-medium hover:bg-white/[0.06]">
                        {g.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <ul className="mt-6 flex flex-col border-t border-white/10">
                  {nav
                    .filter((n) => !("mega" in n) && !("groups" in n))
                    .map((n) => (
                      <li key={n.href}>
                        <Link href={n.href} className="flex min-h-12 items-center border-b border-white/10 text-[17px]">
                          {n.label}
                        </Link>
                      </li>
                    ))}
                  <li>
                    <Link href="/rezerv" className="flex min-h-12 items-center border-b border-white/10 text-[17px]">
                      {cta.book}
                    </Link>
                  </li>
                </ul>
                {phone && (
                  <a href={`tel:${phone}`} className="mt-5 inline-flex min-h-12 items-center gap-2 text-[17px] font-bold text-[#8fe3dc]">
                    <Phone aria-hidden className="size-5" />
                    <bdi dir="ltr">{toFarsiDigits(phone)}</bdi>
                  </a>
                )}
              </>
            )}
          </nav>
          <div className="border-t border-white/10 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
            <Button variant="hero" block href="/tashkhis">
              {cta.start}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
