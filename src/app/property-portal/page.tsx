import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { EmailContactForm } from "@/components/EmailContactForm";

export const metadata: Metadata = {
  title: "Property Key and Lock Portal for NYC",
  description: "One place for your buildings, lock requests and request history. Built for New York City property managers. Not open yet; register your interest.",
  alternates: { canonical: "/property-portal" },
  openGraph: { type: "website", url: "/property-portal", title: "Every door. One place to ask.", description: "A property key and lock portal for New York City managers. Not open yet.", images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image", title: "Every door. One place to ask.", description: "A property key and lock portal for New York City managers. Not open yet.", images: ["/opengraph-image"] },
  robots: { index: false, follow: false },
};

const FEATURES = [
  ["Your buildings in one place", "Add each property with its address and unit count."],
  ["Requests tied to the building", "Ask for turnover rekeys, lock changes and resident lockout help against the right property."],
  ["A history you can check", "See what was asked for, where, and its status."],
] as const;

export default function Page() {
  return (
    <div className="kh-theme min-h-screen">
      <Nav />
      <main>
        <section className="kh-wrap py-14 lg:py-20">
          <div className="kh-kicker">For New York City property managers</div>
          <h1 className="kh-heading mt-4">Every door.<br />One place to ask.</h1>
          <p className="mt-6 max-w-xl text-xl leading-relaxed">Less texting around for keys and locks. One record for your buildings and requests.</p>
          <a href="#interest" className="kh-primary mt-8 rounded-full px-7 py-4 font-bold">Ask for early access →</a>
          <p className="mt-4 text-sm opacity-70">The portal is not open yet.</p>
        </section>

        <section className="bg-white/75 py-14">
          <div className="kh-wrap">
            <h2 className="text-4xl font-black">What it is built to do</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {FEATURES.map(([title, text]) => (
                <div key={title} className="kh-card rounded-3xl border p-6">
                  <h3 className="text-xl font-bold">{title}</h3>
                  <p className="mt-3 opacity-75">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="interest" className="bg-lime-100 py-14">
          <div className="kh-wrap max-w-2xl">
            <h2 className="text-4xl font-black">Manage buildings in New York City?</h2>
            <p className="mt-4">Tell us how many buildings and units you look after. Never send door codes, passwords or key locations.</p>
            <EmailContactForm defaultTopic="Business account support" />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
