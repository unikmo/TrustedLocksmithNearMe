import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { NOINDEX_META } from "@/lib/robots-policy";

export const metadata: Metadata = { title: "Sign in", robots: NOINDEX_META };

export default function Page() {
  redirect("/login");
}
