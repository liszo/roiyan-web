import type { Metadata } from "next";
import { LandingPage } from "@/components/site/LandingPage";
import { landings } from "@/lib/copy/landings";
import { currentMonth } from "@/lib/copy/time";

const l = landings["sazman"];

export const metadata: Metadata = { title: l.eyebrow, description: l.lead, alternates: { canonical: "/sazman" } };

export default async function Page() {
  return <LandingPage l={l} month={await currentMonth()} />;
}
