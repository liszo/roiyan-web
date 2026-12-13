import type { Metadata } from "next";
import { LandingPage } from "@/components/site/LandingPage";
import { landings } from "@/lib/copy/landings";
import { currentMonth } from "@/lib/copy/time";

const l = landings["kasb-o-kar"];

export const metadata: Metadata = { title: l.eyebrow, description: l.lead, alternates: { canonical: "/kasb-o-kar" } };

export default async function Page() {
  return <LandingPage l={l} month={await currentMonth()} />;
}
