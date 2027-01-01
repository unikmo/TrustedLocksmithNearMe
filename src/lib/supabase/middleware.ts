import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-cookie";

export async function updateSession(request: NextRequest) {
  const response = NextResponse.next({ request });
  const signedIn = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const path = request.nextUrl.pathname;
  const isProtected = ["/app", "/property-manager", "/provider", "/admin", "/providers/claim"].some(
    (prefix) => path === prefix || path.startsWith(prefix + "/"),
  );
  if (isProtected && !signedIn) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  return response;
}
