import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Keys Happen Live — Brooklyn",
  description: "A planned community event in Brooklyn exploring everyday key problems, smart locks and practical backup plans.",
  alternates: { canonical: "/keys-happen-live" },
  openGraph: { type: "website", url: "/keys-happen-live", title: "Keys Happen Live — Brooklyn", description: "A planned community event with comedy, key stories, challenges and smart-lock demonstrations.", images: ["/keys-happen/empty-pockets.webp"] },
  twitter: { card: "summary_large_image", title: "Keys Happen Live — Brooklyn", description: "A planned community event with comedy, key stories, challenges and smart-lock demonstrations.", images: ["/keys-happen/empty-pockets.webp"] },
};

const activities = [
  ["Comedy & key stories", "Laugh at the little moments when keys happen, with live storytelling and comedy planned."],
  ["Pocket-Pat Challenge", "Put your everyday key habits to the test with a lighthearted challenge."],
  ["Smart-lock demonstrations", "Explore smart-lock options through supervised demonstrations, from door fit to backup access."],
  ["Photo moments", "Turn a familiar keys moment into a fun memory."],
  ["Meet local locksmiths", "Planned conversations with local experts about smarter access and practical prevention."],
  ["Music & event host", "Music and an MC are part of the planned live experience."],
] as const;
const contactHref = "mailto:" + SITE.contactEmail + "?subject=" + encodeURIComponent("Keys Happen Live — Brooklyn partnership");

export default function Page() {
  return (
    <div className="kh-theme min-h-screen"><Nav/><main>
      <section className="bg-lime-100 py-16 sm:py-24"><div className="kh-wrap grid items-center gap-8 lg:grid-cols-[.9fr_1.1fr]"><div>
        <div className="kh-kicker">Keys Happen Live — Brooklyn</div>
        <h1 className="kh-heading mt-4 max-w-4xl">Come for the fun.<br/>Leave with smarter keys.</h1>
        <p className="mt-6 max-w-2xl text-xl leading-relaxed">We are planning a free community event in Brooklyn where everyday key mishaps become comedy, friendly challenges and smart-lock discoveries.</p>
        <p className="mt-6 font-semibold">Event in development. Details will be announced once confirmed.</p>
        </div><figure className="overflow-hidden rounded-3xl"><img src="/keys-happen/empty-pockets.webp" width={1200} height={800} alt="A man checks his empty pockets outside his home while his dog watches through the door" className="block h-auto w-full" fetchPriority="high" decoding="async"/><figcaption className="bg-white/80 px-4 py-3 text-xs opacity-75">A Keys Happen campaign moment.</figcaption></figure>
      </div></section>
      <section className="kh-wrap py-16">
        <h2 className="text-4xl font-black">A little comedy. A lot of smarter keys.</h2><p className="mt-3 max-w-2xl text-lg">Here is what we are planning for the live experience.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">{activities.map(([title,description])=>
          <article key={title} className="kh-card rounded-3xl border p-8"><h3 className="text-2xl font-bold">{title}</h3><p className="mt-3 leading-relaxed opacity-75">{description}</p></article>
        )}</div>
        <p className="mt-5 text-sm opacity-75">Sponsor giveaways may be included if support is secured. Program elements are subject to confirmation.</p>
      </section>
      <section className="bg-white/75 py-14"><div className="kh-wrap grid items-start gap-8 md:grid-cols-[1.2fr_.8fr]">
        <div><h2 className="text-4xl font-black">Help bring it to Brooklyn.</h2><p className="mt-4 max-w-xl text-lg">We welcome conversations with local locksmiths, community groups and potential event sponsors interested in approachable key and smart-lock education.</p><a href={contactHref} className="kh-primary mt-7 inline-flex rounded-full px-7 py-3 font-bold">Email us about participation →</a><p className="mt-3 text-sm opacity-75">Opens your email app. This is not event registration, a reservation or a confirmed partnership.</p></div>
        <div className="kh-card rounded-3xl border p-7"><h3 className="text-2xl font-bold">A little preparation today.</h3><p className="mt-3">You don't have to wait for the event to make a household backup plan.</p><Link href="/keys-happen" className="mt-5 inline-flex font-bold underline">Make my free plan →</Link></div>
      </div></section>
    </main><Footer/></div>
  );
}
