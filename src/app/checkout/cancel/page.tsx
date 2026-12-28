import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { NOINDEX_META } from "@/lib/robots-policy";

export const metadata: Metadata = {
  title: "Checkout cancelled",
  robots: NOINDEX_META,
};

export default function Page() {
  return (
    <div className="kh-theme min-h-screen">
      <Nav />
      <main className="kh-wrap py-16">
        <h1 className="kh-heading">Checkout cancelled</h1>
        <p className="mt-4 max-w-2xl text-lg">No payment was taken. You can return to property services or Keys Happen Live to try again.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/for-businesses" className="kh-primary inline-flex rounded-full px-6 py-3 font-bold">Property services →</Link>
          <Link href="/keys-happen-live" className="rounded-full border border-slate-400 px-6 py-3 font-semibold">Keys Happen Live →</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
