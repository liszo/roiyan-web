import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";

// Case pages render only for permissioned cases from the API (none published yet, file 32 §13).
export default function CasePage() {
  return (
    <Suspense fallback={null}>
      <NoCase />
    </Suspense>
  );
}

async function NoCase(): Promise<never> {
  await connection();
  notFound();
}
