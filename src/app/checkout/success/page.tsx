import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { NOINDEX_META } from "@/lib/robots-policy";

export const metadata: Metadata = {
  title: "Checkout received",
  robots: NOINDEX_META,
};

export default function Page() {
  return (
    <div className="kh-theme min-h-screen">
      <Nav />
      <main className="kh-wrap py-16">
        <h1 className="kh-heading">Payment submitted</h1>
        <p className="mt-4 max-w-2xl text-lg">If Stripe confirmed the USD card or US bank payment, the scheduled request or sponsorship is recorded. Field locksmith work is performed by independent participating providers after coverage is confirmed.</p>
        <Link href="/" className="kh-primary mt-8 inline-flex rounded-full px-6 py-3 font-bold">Back to TLNM →</Link>
      </main>
      <Footer />
    </div>
  );
}
