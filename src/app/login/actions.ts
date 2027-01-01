"use server";

import { safeBusinessNext } from "@/lib/business-only";
import { redirect } from "next/navigation";
import { authenticate } from "@/lib/account-auth";

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/property-manager");
  const result = await authenticate(email, password);
  if (!result.ok) {
    if (result.unverified) redirect(`/verify?email=${encodeURIComponent(result.email)}`);
    redirect(`/login?error=${encodeURIComponent(result.error)}`);
  }
  redirect(safeBusinessNext(next));
}
