import { NextRequest, NextResponse } from "next/server";
import { attachCheckoutSession, insertLiveInquiry } from "@/lib/hosteurope-db";
import { isEmail, isSameOrigin, textField } from "@/lib/public-intake";
import { LIVE_SPONSOR_PACKAGES, createUsdCheckoutSession, hasStripeCheckoutConfig, type LiveSponsorPackageId } from "@/lib/stripe-checkout";
import { notifyAdmin } from "@/lib/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (textField(body.website, 200)) return NextResponse.json({ ok: true });

  const kind = textField(body.kind, 20) === "sponsor" ? "sponsor" : "rsvp";
  const name = textField(body.name, 100);
  const email = textField(body.email, 254);
  const organization = textField(body.organization, 160);
  const notes = textField(body.notes, 4000);
  const packageId = textField(body.package_id, 40) as LiveSponsorPackageId;

  if (!name || !isEmail(email)) {
    return NextResponse.json({ error: "Enter your name and a valid email address." }, { status: 400 });
  }

  if (kind === "rsvp") {
    const record = await insertLiveInquiry({
      kind, name, email, organization, packageId: null, notes, amountCents: 0,
    });
    notifyAdmin({
      eventType: "LiveRsvp",
      userName: name,
      userEmail: email,
      details: `Organization: ${organization}\nNotes: ${notes}\nRecord: ${record.id}`,
      actionTaken: "Keys Happen Live RSVP stored.",
    });
    return NextResponse.json({ ok: true, id: record.id });
  }

  if (!(packageId in LIVE_SPONSOR_PACKAGES)) {
    return NextResponse.json({ error: "Choose a sponsorship package." }, { status: 400 });
  }

  const pack = LIVE_SPONSOR_PACKAGES[packageId];
  const record = await insertLiveInquiry({
    kind, name, email, organization, packageId, notes, amountCents: pack.amountCents,
  });
  notifyAdmin({
    eventType: "LiveSponsor",
    userName: name,
    userEmail: email,
    details: `Organization: ${organization}\nPackage: ${packageId}\nNotes: ${notes}\nRecord: ${record.id}`,
    actionTaken: "Sponsorship inquiry stored.",
  });

  if (!hasStripeCheckoutConfig()) {
    return NextResponse.json({ error: "The sponsorship inquiry was saved, but USD checkout is not configured yet.", id: record.id }, { status: 503 });
  }

  const session = await createUsdCheckoutSession({
    amountCents: pack.amountCents,
    productName: pack.name,
    customerEmail: email,
    clientReferenceId: record.id,
    metadata: { kind: "live_sponsor", record_id: record.id, package_id: packageId },
  });
  if (!session.url) return NextResponse.json({ error: "Checkout could not be started." }, { status: 502 });
  await attachCheckoutSession("live_inquiries", record.id, session.id);
  return NextResponse.json({ ok: true, checkoutUrl: session.url, id: record.id });
}
