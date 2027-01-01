import { NextRequest, NextResponse } from "next/server";
import { attachCheckoutSession, insertPropertyServiceRequest } from "@/lib/hosteurope-db";
import { intField, isEmail, isSameOrigin, textField } from "@/lib/public-intake";
import { PROPERTY_SERVICES, createUsdCheckoutSession, hasStripeCheckoutConfig, propertyAmountCents, type PropertyServiceId } from "@/lib/stripe-checkout";
import { notifyAdmin } from "@/lib/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (textField(body.website, 200)) return NextResponse.json({ ok: true });

  const name = textField(body.name, 100);
  const email = textField(body.email, 254);
  const company = textField(body.company, 160);
  const serviceArea = textField(body.service_area, 160);
  const serviceType = textField(body.service_type, 40) as PropertyServiceId;
  const scheduledFor = textField(body.scheduled_for, 32);
  const notes = textField(body.notes, 4000);
  const units = intField(body.units, 1, 10000, 1);
  const cylinders = intField(body.cylinders, 1, 500, 1);

  if (!name || !company || !serviceArea || !scheduledFor || !isEmail(email) || !(serviceType in PROPERTY_SERVICES)) {
    return NextResponse.json({ error: "Enter the business contact, service area, scheduled date and service type." }, { status: 400 });
  }

  const amountCents = propertyAmountCents(serviceType, cylinders);
  const record = await insertPropertyServiceRequest({
    name, email, company, serviceArea, serviceType, units, cylinders, scheduledFor, notes, amountCents,
  });
  notifyAdmin({
    eventType: "Lead",
    userName: name,
    userEmail: email,
    details: `Company: ${company}\nArea: ${serviceArea}\nService: ${serviceType}\nUnits: ${units}\nCylinders: ${cylinders}\nDate: ${scheduledFor}\nNotes: ${notes}\nRecord: ${record.id}`,
    actionTaken: "Property service request stored.",
  });

  if (!hasStripeCheckoutConfig()) {
    return NextResponse.json({ error: "The request was saved, but USD checkout is not configured yet.", id: record.id }, { status: 503 });
  }

  const session = await createUsdCheckoutSession({
    amountCents,
    productName: PROPERTY_SERVICES[serviceType].name,
    customerEmail: email,
    clientReferenceId: record.id,
    metadata: { kind: "property_service", record_id: record.id },
  });
  if (!session.url) return NextResponse.json({ error: "Checkout could not be started." }, { status: 502 });
  await attachCheckoutSession("property_service_requests", record.id, session.id);
  return NextResponse.json({ ok: true, checkoutUrl: session.url, id: record.id });
}
