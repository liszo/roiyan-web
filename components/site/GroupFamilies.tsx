import { connection } from "next/server";
import { getFeatured } from "@/lib/api/client";
import { load } from "@/lib/api/load";
import { FamilyGrid } from "./FamilyGrid";

// Popular services a buyer group may buy (landing pages, fix pack C §7). Links carry ?g= so the family
// page lists that group's services first. Silent when the API fails: the landing page works without it.
export async function GroupFamilies({ group }: { group: "G1" | "G2" | "G3" | "G4" }) {
  await connection();
  const res = await load(`landing/${group}/featured`, () => getFeatured(group));
  if (!res.ok) return null;
  const list = res.data.filter((f) => f.memberCount > 0);
  if (!list.length) return null;
  return (
    <div className="mt-8">
      <h3 className="mb-3 text-lg font-bold">خدمات پرطرفدار برای شما</h3>
      <FamilyGrid families={list} query={`?g=${group}`} />
    </div>
  );
}
