"use server";

import { redirect } from "next/navigation";
import { registerAccount } from "@/lib/account-auth";
import { notifyAdmin } from "@/lib/mailer";

export async function registerProvider(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const provider = String(formData.get("provider") ?? "").trim();
  const invite = String(formData.get("invite") ?? "").trim();

  if (!name || !email || password.length < 8) {
    const query = new URLSearchParams({ provider, invite, email, error: "Name, email, and an 8+ character password are required." });
    redirect(`/providers/register?${query.toString()}`);
  }

  const result = await registerAccount({ email, password, fullName: name, role: "provider" });
  if (!result.ok) {
    const query = new URLSearchParams({ provider, invite, email, error: result.error });
    redirect(`/providers/register?${query.toString()}`);
  }

  notifyAdmin({
    eventType: "Registration",
    userName: name,
    userEmail: email,
    details: `Role: provider\nProvider: ${provider || "(none)"}\nInvite: ${invite ? "present" : "none"}`,
    actionTaken: "Provider account created; verification email issued. Sign-in stays blocked until the email is verified.",
  });

  const nextParams = new URLSearchParams();
  if (provider) nextParams.set("provider", provider);
  if (invite) nextParams.set("invite", invite);
  const next = `/providers/claim${nextParams.size ? `?${nextParams.toString()}` : ""}`;
  redirect(`/verify?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`);
}
