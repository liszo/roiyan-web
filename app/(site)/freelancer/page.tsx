import type { Metadata } from "next";
import { LandingPage } from "@/components/site/LandingPage";
import { landings } from "@/lib/copy/landings";
import { currentMonth } from "@/lib/copy/time";

const l = landings["freelancer"];

export const metadata: Metadata = { title: l.eyebrow, description: l.lead, alternates: { canonical: "/freelancer" } };

export default async function Page() {
  return <LandingPage l={l} month={await currentMonth()} />;
}
