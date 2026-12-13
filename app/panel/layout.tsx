import type { Metadata } from "next";

// Founders' panel (D-093): internal, never indexed, no marketing chrome or effects.
export const metadata: Metadata = { title: "پنل رویان", robots: { index: false, follow: false } };

export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  return <div className="min-h-dvh bg-bg">{children}</div>;
}
