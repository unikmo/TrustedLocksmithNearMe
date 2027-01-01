import { NextResponse } from "next/server";
import { verifyAccountToken } from "@/lib/account-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  const { origin } = new URL(request.url);
  const accountId = await verifyAccountToken(token);
  if (!accountId) return NextResponse.redirect(`${origin}/verify?error=${encodeURIComponent("That verification link is invalid or expired.")}`);
  return NextResponse.redirect(`${origin}/login?notice=${encodeURIComponent("Email verified. Sign in to continue.")}`);
}
