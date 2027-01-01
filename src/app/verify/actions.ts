"use server";

import { redirect } from "next/navigation";
import { resendVerification, verifyAccountCode } from "@/lib/account-auth";

export async function verifyCode(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const code = String(formData.get("code") ?? "").trim();
  const next = String(formData.get("next") ?? "/login");
  const ok = await verifyAccountCode(email, code);
  if (!ok) redirect(`/verify?email=${encodeURIComponent(email)}&error=${encodeURIComponent("That code is invalid or expired.")}`);
  redirect(`/login?notice=${encodeURIComponent("Email verified. Sign in to continue.")}&next=${encodeURIComponent(next)}`);
}

export async function resendCode(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const next = String(formData.get("next") ?? "");
  if (email) await resendVerification(email);
  const query = new URLSearchParams({ email, notice: "If that account is waiting, a new code was sent." });
  if (next) query.set("next", next);
  redirect(`/verify?${query.toString()}`);
}
