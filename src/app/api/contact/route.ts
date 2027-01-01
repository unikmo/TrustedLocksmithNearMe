import { NextRequest, NextResponse } from "next/server";
import { insertContactMessage } from "@/lib/hosteurope-db";
import { notifyAdmin } from "@/lib/mailer";
import { isEmail, isSameOrigin, textField } from "@/lib/public-intake";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function eventTypeForTopic(topic: string) {
  return /trust|safety|report/i.test(topic) ? "Report" : "Contact";
}

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  const raw = await req.text();
  if (raw.length > 12000) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (textField(body.website, 200)) return NextResponse.json({ ok: true });

  const name = textField(body.name, 100);
  const email = textField(body.email, 254);
  const topic = textField(body.topic, 60) || "General";
  const message = textField(body.message, 5000);
  if (!name || /[\r\n\x00-\x1f]/.test(name)) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (message.length < 2) return NextResponse.json({ error: "Please enter a message." }, { status: 400 });

  const record = await insertContactMessage({ name, email, topic, message, company: "", serviceArea: "" });
  notifyAdmin({
    eventType: eventTypeForTopic(topic),
    userName: name,
    userEmail: email,
    details: `Topic: ${topic}\nMessage: ${message}\nRecord: ${record.id}`,
    actionTaken: "Contact message stored.",
  });
  return NextResponse.json({ ok: true, id: record.id });
}
