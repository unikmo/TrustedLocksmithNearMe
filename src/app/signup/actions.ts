"use server";
import { BUSINESS_REQUESTS_AVAILABLE } from "@/lib/business-availability";
import { redirect } from "next/navigation";
import { registerAccount } from "@/lib/account-auth";
import { notifyAdmin } from "@/lib/mailer";

export async function signup(formData: FormData) {
  if (!BUSINESS_REQUESTS_AVAILABLE) redirect("/signup?error=Business%20onboarding%20and%20enquiries%20are%20temporarily%20unavailable.%20Nothing%20was%20submitted.");
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("name") ?? "").trim();
  const company = String(formData.get("company") ?? "").trim();
  if (!company || !fullName || !email || password.length < 8 || formData.get("business_confirmation") !== "yes") {
    redirect("/signup?error=Enter your business details and confirm that you represent a property business.");
  }
  const result = await registerAccount({ email, password, fullName, companyName: company, role: "property_business" });
  if (!result.ok) redirect(`/signup?error=${encodeURIComponent(result.error)}`);
  notifyAdmin({
    eventType: "Registration",
    userName: fullName,
    userEmail: email.toLowerCase(),
    details: `Role: property business\nCompany: ${company}`,
    actionTaken: "Account created; verification email issued. Sign-in stays blocked until the email is verified.",
  });
  redirect(`/verify?email=${encodeURIComponent(email.toLowerCase())}`);
}
