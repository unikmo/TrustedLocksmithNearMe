import { NextResponse } from "next/server";
import { findCheckoutRecord, markCheckoutPaid } from "@/lib/hosteurope-db";
import { notifyAdmin } from "@/lib/mailer";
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
    const sessionId = event.data.object.id;
    const record = await findCheckoutRecord(sessionId);
    await markCheckoutPaid(sessionId);
    if (record) {
      notifyAdmin({
        eventType: "Checkout",
        userName: record.name,
        userEmail: record.email,
        details: `${record.details}\nRecord: ${record.id}\nStripe session: ${sessionId}`,
        actionTaken: "Checkout marked paid.",
      });
    }
  }
  return NextResponse.json({ received: true });
}
