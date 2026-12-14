"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

/** Re-runs the server render of the current page (no full reload). */
export function RetryButton({ label = "دوباره تلاش کنید" }: { label?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button variant="brand" status={pending ? "loading" : "idle"} onClick={() => start(() => router.refresh())}>
      {label}
    </Button>
  );
}
