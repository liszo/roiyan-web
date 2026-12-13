import type { Metadata } from "next";
import { PosterFrame } from "./PosterFrame";

// Internal: renders the hero scene at its sealed frame for scripts/make-hero-poster.mjs. Not indexed.
export const metadata: Metadata = { title: "Hero poster (internal)", robots: { index: false, follow: false } };

export default function HeroPosterPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-night">
      <PosterFrame />
    </main>
  );
}
