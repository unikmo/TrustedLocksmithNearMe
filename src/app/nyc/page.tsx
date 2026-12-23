import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { EmailContactForm } from "@/components/EmailContactForm";

export const metadata: Metadata = {
  title: "Keys Happen NYC: Smart Locks and Rekeys",
  description: "Thinking about a smart lock in New York City? Explore door compatibility, rekeys and backup planning.",
  alternates: { canonical: "/nyc" },
  openGraph: { type: "website", url: "/nyc", title: "Keys Happen NYC: Smart Locks and Rekeys in Brooklyn", description: "No emergency needed. Explore smart locks and rekeys in New York City.", images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image", title: "Keys Happen NYC: Smart Locks and Rekeys in Brooklyn", description: "No emergency needed. Smart locks and rekeys in Brooklyn.", images: ["/opengraph-image"] },
};

const MOMENTS = [
  ["After a lockout", "Back inside? With a code, there is no key to forget next time."],
  ["Moving day", "New home, unknown number of old keys."],
  ["Changed household", "A roommate or partner moved out."],
  ["Guests and helpers", "Cleaners, sitters and visitors, without cutting another key."],
  ["The install that stalled", "You bought the lock. The door has other ideas."],
] as const;

const CHECKS = [
  ["Your door", "Lock type and door fit decide which smart locks work."],
  ["Your landlord", "Renting? Ask before changing anything, and check your lease."],
  ["Your backup", "Know how you get in if the battery or the app lets you down."],
] as const;

export default function Page() {
  return (
    <div className="kh-theme min-h-screen">
      <Nav />
      <main>
        <section className="kh-wrap grid items-center gap-8 py-14 lg:grid-cols-[.9fr_1.1fr] lg:py-20">
          <div className="min-w-0">
            <div className="kh-kicker">Keys Happen NYC</div>
            <h1 className="kh-heading mt-4">Your next key<br />might be a code.</h1>
            <p className="mt-6 max-w-xl text-xl leading-relaxed">No emergency needed. Just one less key to lose, copy or chase.</p>
            <a href="#interest" className="kh-primary mt-8 rounded-full px-7 py-4 font-bold">Tell us you're interested →</a>
          </div>
          <div className="overflow-hidden rounded-3xl">
            <img src="/keys-happen/nyc-brownstone-moment.webp" width={1440} height={810} alt="A woman shares a questioning glance with her French bulldog on a brownstone doorstep" className="block h-auto w-full" fetchPriority="high" decoding="async" />
          </div>
        </section>

        <section className="bg-white/75 py-14">
          <div className="kh-wrap">
            <h2 className="text-4xl font-black">Good moments to think about it</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {MOMENTS.map(([title, text]) => (
                <div key={title} className="kh-card rounded-3xl border p-6">
                  <h3 className="text-xl font-bold">{title}</h3>
                  <p className="mt-3 opacity-75">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="kh-wrap grid gap-8 py-14 md:grid-cols-2">
          <div>
            <h2 className="text-4xl font-black">Check these first</h2>
            <dl className="mt-8 grid gap-5">
              {CHECKS.map(([title, text]) => (
                <div key={title}>
                  <dt className="text-lg font-bold">{title}</dt>
                  <dd className="mt-1 opacity-75">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="kh-card rounded-3xl border p-8">
            <h2 className="text-2xl font-bold">Published labor price</h2>
            <div className="mt-3 text-5xl font-black">$129</div>
            <p className="mt-5">Labor and travel for one compatible smart lock that you supply. Hardware, door changes, electrical work and network troubleshooting are not included.</p>
            <p className="mt-4 text-sm opacity-70">Any job is confirmed in writing before it starts.</p>
          </div>
        </section>

        <section className="kh-wrap pb-14">
          <div className="kh-card rounded-3xl border p-8">
            <h2 className="text-2xl font-bold">Keeping your lock? Think about a rekey.</h2>
            <p className="mt-3">Same lock, new key. The published price is $75 including travel and the first standard cylinder, then $29 for each additional one. It also makes a fresh start to give a new homeowner; gift vouchers are not available yet.</p>
          </div>
        </section>

        <section className="kh-wrap pb-14"><div className="kh-card rounded-3xl border p-8"><h2 className="text-2xl font-bold">Keys Happen Live — Brooklyn</h2><p className="mt-3">We are planning a community event with key stories, smart-lock demonstrations and practical ways to make life a little easier.</p><Link href="/keys-happen-live" className="mt-5 inline-flex font-bold underline">Explore the event concept →</Link></div></section>

        <section id="interest" className="bg-lime-100 py-14">
          <div className="kh-wrap max-w-2xl">
            <h2 className="text-4xl font-black">Want one? Tell us about your door.</h2>
            <p className="mt-4">Send your ZIP code and the lock you have or want. This is not a booking. Never send door codes, passwords or spare-key locations.</p>
            <EmailContactForm defaultTopic="Smart lock (Brooklyn)" />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
