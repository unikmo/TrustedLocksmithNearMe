import { NextResponse, type NextRequest } from "next/server";
import { BUSINESS_REQUESTS_AVAILABLE } from "@/lib/business-availability";
import { businessRedirect } from "@/lib/business-only";
import { updateSession } from "@/lib/supabase/middleware";
import { isPrivatePath, NOINDEX_HEADER } from "@/lib/robots-policy";

const LEGACY_PUBLIC_HOSTS = new Set([
  "mykeepwell.vercel.app",
  "keepwell-eta.vercel.app",
  "mykeepwell-unikmos-projects.vercel.app",
  "mykeepwell-git-main-unikmos-projects.vercel.app",
]);

export async function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.toLowerCase().split(":")[0] ?? "";
  const proto = request.headers.get("x-forwarded-proto")?.split(",").pop()?.trim() || request.nextUrl.protocol.replace(":", "");
  if (host === "trustedlocksmithnearme.com" || host === "www.trustedlocksmithnearme.com") {
    if (proto === "http" || host.startsWith("www.")) {
      const httpsUrl = new URL(request.nextUrl.pathname + request.nextUrl.search, "https://trustedlocksmithnearme.com");
      return NextResponse.redirect(httpsUrl, 301);
    }
  }

  if (LEGACY_PUBLIC_HOSTS.has(host)) {
    const canonical = new URL(request.nextUrl.pathname + request.nextUrl.search, "https://trustedlocksmithnearme.com");
    return NextResponse.redirect(canonical, 308);
  }

  if (request.nextUrl.pathname === "/sign-in") {
    const signIn = NextResponse.redirect(new URL("/login", request.url), 307);
    signIn.headers.set("X-Robots-Tag", NOINDEX_HEADER);
    return signIn;
  }

  const target = businessRedirect(request.nextUrl.pathname);
  if (target) {
    const destination = new URL(target, request.url);
    // Discard consumer query strings and never forward their POST body.
    return NextResponse.redirect(destination, request.method === "GET" || request.method === "HEAD" ? 308 : 303);
  }
  if (!BUSINESS_REQUESTS_AVAILABLE && ["/property-manager", "/signup"].includes(request.nextUrl.pathname)) {
    const gated = NextResponse.next();
    gated.headers.set("X-Robots-Tag", NOINDEX_HEADER);
    return gated;
  }
  // Public B2B content does not need an auth-network round trip.
  const path = request.nextUrl.pathname;
  let response = NextResponse.next();
  try {
    if (["/property-manager", "/provider", "/providers/claim", "/admin", "/login", "/signup", "/auth", "/verify"].some(prefix => path === prefix || path.startsWith(prefix + "/"))) {
      response = await updateSession(request);
    }
  } catch {
    response = NextResponse.next();
  }
  if (isPrivatePath(path)) response.headers.set("X-Robots-Tag", NOINDEX_HEADER);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
