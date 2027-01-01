import { NextRequest, NextResponse } from "next/server";
import { insertPartnerApplication } from "@/lib/hosteurope-db";
import { isEmail, isSameOrigin, textField } from "@/lib/public-intake";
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
  const businessName = textField(body.business_name, 160);
  const serviceArea = textField(body.service_area, 160);
  const licenseInfo = textField(body.license_info, 500);
  const notes = textField(body.notes, 4000);

  if (!name || !businessName || !serviceArea || !isEmail(email)) {
    return NextResponse.json({ error: "Enter the business name, contact email and service area." }, { status: 400 });
  }

  const record = await insertPartnerApplication({ name, email, businessName, serviceArea, licenseInfo, notes });
  notifyAdmin({
    eventType: "PartnerApplication",
    userName: name,
    userEmail: email,
    details: `Business: ${businessName}\nArea: ${serviceArea}\nLicense: ${licenseInfo}\nNotes: ${notes}\nRecord: ${record.id}`,
    actionTaken: "Partner application stored.",
  });
  return NextResponse.json({ ok: true, id: record.id });
}
