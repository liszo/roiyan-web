import { NextResponse, type NextRequest } from "next/server";
import { encodeUtm, pickUtm, UTM_COOKIE, UTM_MAX_AGE } from "@/lib/utm";

// Next.js 16 proxy (formerly middleware): runs before pages.
// 1. First-touch UTM: the first campaign link a visitor arrives with is kept for 30 days (lib/utm.ts).
// 2. /panel: without a staff session cookie, go to the login screen. This only hides pages —
//    every panel request is still checked by the API (CLAUDE.md rule 5).

export const STAFF_COOKIE = "roiyan_staff";

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (pathname.startsWith("/panel") && pathname !== "/panel/login" && !request.cookies.has(STAFF_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = "/panel/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  if (!request.cookies.has(UTM_COOKIE)) {
    const utm = pickUtm(searchParams);
    if (Object.keys(utm).length) {
      response.cookies.set(UTM_COOKIE, encodeUtm(utm), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: UTM_MAX_AGE,
        path: "/",
      });
    }
  }
  return response;
}

export const config = {
  // Pages only: skip static files, images, the revalidate webhook and Next internals.
  matcher: ["/((?!_next/|api/|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|woff2?)$).*)"],
};
