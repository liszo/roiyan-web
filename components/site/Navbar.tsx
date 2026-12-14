"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { cta, groups, nav } from "@/lib/copy/site";
import { pillarCopy } from "@/lib/copy/pillars";
import { toFarsiDigits } from "@/lib/farsiNumerals";
import { PillarIcon } from "./PillarIcon";
import "./night.css";
import { pillarPath } from "@/lib/slugs";

// Marketing navbar (build pack prompt 3). Sits over the NIGHT hero, turns into teal glass after 24 px.
// «خدمات» opens a mega-menu of the six pillars written as problems; «راه‌حل‌ها» lists the four buyers.
// Hover opens on fine pointers; click/tap and keyboard always work; Esc and outside clicks close.
// Mobile: a full-screen sheet with the CTA pinned at the bottom, scroll lock and a focus trap.

type MenuId = "services" | "groups" | null;

/** Reads the current path (needs a Suspense boundary on dynamic routes; see the (site) layout). */
export function Navbar({ phone }: { phone?: string }) {
  return <NavbarView phone={phone} pathname={usePathname()} />;
}

/** The same bar without the current path: the Suspense fallback while a dynamic page streams. */
export function NavbarStatic({ phone }: { phone?: string }) {
  return <NavbarView phone={phone} pathname="" />;
}

function NavbarView({ phone, pathname }: { phone?: string; pathname: string }) {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState<MenuId>(null);
  const [sheet, setSheet] = React.useState(false);
  const barRef = React.useRef<HTMLElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);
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
    el?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheet(false);
      if (e.key !== "Tab" || !el) return;
      const items = [...el.querySelectorAll<HTMLElement>("a,button")];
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
                        "flex min-h-11 items-center gap-1 rounded-full px-3.5 text-[15px] font-medium transition-colors hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-[#8fe3dc]",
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
                      "flex min-h-11 items-center rounded-full px-3.5 text-[15px] font-medium transition-colors hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-[#8fe3dc]",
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
            className="flex size-11 items-center justify-center rounded-full hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-[#8fe3dc] lg:hidden"
          >
            <Menu className="size-6" />
          </button>
        </div>
      </div>

      {/* Desktop mega-menu: six pillars as problems */}
      <div
        id="menu-services"
        hidden={open !== "services"}
        onPointerEnter={hoverOpen("services")}
        onPointerLeave={hoverClose}
        className="absolute inset-x-0 top-full hidden border-t border-white/10 bg-night shadow-2xl lg:block"
      >
        <div className="mx-auto grid max-w-[1200px] grid-cols-3 gap-2 px-8 py-6">
          {pillarCopy.map((p) => (
            <Link
              key={p.code}
              href={pillarPath(p.slug)}
              className="group flex gap-4 rounded-[12px] p-4 transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06] focus-visible:outline-3 focus-visible:outline-[#8fe3dc]"
            >
              <PillarIcon code={p.code} className="mt-0.5 size-8 shrink-0 text-[#8fe3dc]" animate={false} />
              <span>
                <span className="block text-base font-bold leading-7">{p.problem}</span>
                <span className="block text-[13px] leading-6 text-white/65">{p.name}</span>
              </span>
            </Link>
          ))}
        </div>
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
              <Link href={g.href} className="block rounded-[12px] p-4 transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06] focus-visible:outline-3 focus-visible:outline-[#8fe3dc]">
                <span className="block text-base font-bold leading-7">{g.label}</span>
                <span className="block text-[13px] leading-6 text-white/65">{g.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Mobile sheet */}
      {sheet && (
        <div
          id="mobile-sheet"
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-label="منو"
          className="night fixed inset-0 z-50 flex flex-col lg:hidden"
          data-aurora=""
        >
          <div className="flex h-16 items-center justify-between px-4">
            <span className="text-2xl font-black">رویان</span>
            <button
              type="button"
              aria-label="بستن منو"
              onClick={() => setSheet(false)}
              className="flex size-11 items-center justify-center rounded-full hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-[#8fe3dc]"
            >
              <X className="size-6" />
            </button>
          </div>
          <nav aria-label="منوی موبایل" className="flex-1 overflow-y-auto px-4 pb-6">
            <p className="mt-2 text-[13px] text-white/60">خدمات، بر اساس مشکل</p>
            <ul className="mt-2 grid grid-cols-1 gap-1">
              {pillarCopy.map((p, i) => (
                <li key={p.code} className="sheet-item" style={{ ["--i" as string]: i }}>
                  <Link href={pillarPath(p.slug)} className="flex min-h-12 items-center gap-3 rounded-[12px] px-2 text-[17px] font-medium hover:bg-white/[0.06]">
                    <PillarIcon code={p.code} className="size-6 shrink-0 text-[#8fe3dc]" animate={false} />
                    {p.problem}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[13px] text-white/60">برای چه کسی</p>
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
