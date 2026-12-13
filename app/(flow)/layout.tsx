import { Analytics } from "@/components/site/Analytics";

// Conversion screens: wizard, plan, booking. Focused layouts, no navbar or page effects (MASTER_BRIEF §1, §7).
export default function FlowLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {children}
      <Analytics />
    </>
  );
}
