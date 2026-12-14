import "server-only";
import { connection } from "next/server";
import { getFeatured, getServices } from "@/lib/api/client";
import { load } from "@/lib/api/load";
import type { MenuData } from "./menu-data";

/**
 * The menu's popular services and service names (cached catalog). The layout passes this PROMISE to the
 * client navbar, which fills the menu in place when it resolves — the bar renders at once and a menu the
 * visitor already opened stays open. Resolves to undefined when the API fails (pillars-only menu).
 */
export async function loadMenu(): Promise<MenuData | undefined> {
  await connection();
  const res = await load("navbar/menu", () => Promise.all([getFeatured(), getServices()]));
  if (!res.ok) return undefined;
  return {
    families: res.data[0].map((f) => ({ slug: f.slug, label: f.labelFa, outcome: f.outcomeLineFa, pillarCode: f.pillarCode, icon: f.icon, aliases: f.searchAliasesFa })),
    services: res.data[1].filter((s) => s.model !== "FREE").map((s) => ({ code: s.code, name: s.nameFa, pillarCode: s.pillarCode })),
  };
}
