import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

// roiyan-api calls this after a price or catalog change in /panel (file 21 §2).
// Secret-checked with REVALIDATE_SECRET (same value in both Liara apps).

const ALLOWED_TAGS = new Set(["catalog"]);

function sameSecret(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("x-revalidate-secret") ?? "";
  if (!secret || !sameSecret(given, secret)) {
    return Response.json({ ok: false }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { tags?: unknown };
  const tags = Array.isArray(body.tags) ? body.tags.filter((t): t is string => typeof t === "string" && ALLOWED_TAGS.has(t)) : ["catalog"];
  // "max": visitors get the cached page while fresh prices load (Next.js 16 recommended profile)
  for (const tag of tags) revalidateTag(tag, "max");
  return Response.json({ ok: true, revalidated: tags });
}
