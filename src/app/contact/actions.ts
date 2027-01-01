"use server";
import { BUSINESS_REQUESTS_AVAILABLE } from "@/lib/business-availability";
import { redirect } from "next/navigation";
import { insertContactMessage } from "@/lib/hosteurope-db";
import { notifyAdmin } from "@/lib/mailer";

export async function submitContact(formData: FormData) {
  if (!BUSINESS_REQUESTS_AVAILABLE) redirect("/business-enquiry?error=Business%20onboarding%20and%20enquiries%20are%20temporarily%20unavailable.%20Nothing%20was%20submitted.");
  const get = (key: string) => String(formData.get(key) ?? "").trim();
  const name = get("name"), email = get("email"), company = get("company"), area = get("service_area"), message = get("message"), topic = get("topic") || "Portfolio enquiry";
  if (get("website")) redirect("/business-enquiry?error=Please%20try%20again.");
  if (!name || !company || !area || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length > 10000) {
    redirect("/business-enquiry?error=Enter%20your%20business%20contact%20details,%20service%20area%20and%20scope.");
  }
  const record = await insertContactMessage({
    name,
    email,
    topic,
    company,
    serviceArea: area,
    message: `Company: ${company}\nService area: ${area}\nUnits: ${get("units") || "Not specified"}\n\n${message}`,
  });
  notifyAdmin({
    eventType: /trust|safety|report/i.test(topic) ? "Report" : "Contact",
    userName: name,
    userEmail: email,
    details: `Company: ${company}\nArea: ${area}\nTopic: ${topic}\nRecord: ${record.id}\n${message}`,
    actionTaken: "Business enquiry stored.",
  });
  redirect("/business-enquiry?sent=1");
}
