import { NextResponse } from "next/server";
import { markCheckoutPaid } from "@/lib/hosteurope-db";
import { verifyStripeWebhook } from "@/lib/stripe-connect";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!verifyStripeWebhook(rawBody, signature)) {
    return NextResponse.json({ received: false }, { status: 400 });
  }

  const event = JSON.parse(rawBody) as { type?: string; data?: { object?: { id?: string; payment_status?: string } } };
  if (event.type === "checkout.session.completed" && event.data?.object?.id) {
    await markCheckoutPaid(event.data.object.id);
  }
  return NextResponse.json({ received: true });
}
