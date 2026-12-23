import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { PAGE_VISUALS } from "@/lib/visuals";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Property Services | Scheduled Smart Locks and Rekeys",
  description: "Plan scheduled lock, key and smart-lock work for managed properties, real estate handovers and short-term rentals. Coverage and appointments require confirmation.",
  alternates: { canonical: "/for-businesses" },
  openGraph: { type: "website", url: "/for-businesses", title: "Property Services | Scheduled Smart Locks and Rekeys", description: "Planned property access work for managers, real estate agents and rental operators. Local coverage must be verified.", images: [PAGE_VISUALS.propertyManagers.src] },
  twitter: { card: "summary_large_image", title: "Property Services | Scheduled Smart Locks and Rekeys", description: "Planned property access work for managers, real estate agents and rental operators. Local coverage must be verified.", images: [PAGE_VISUALS.propertyManagers.src] },
};

const audiences = [
  ["/for-property-managers", "Property managers", "Tenant changes, rekeys and access updates across managed homes and buildings."],
  ["/for-real-estate-agents", "Real estate agents", "A smoother move-in, listing preparation and key handover for buyers and sellers."],
  ["/for-short-term-rentals", "Short-term rental operators", "Plan smart-lock setup, guest access and turnover changes around your calendar."],
] as const;
const steps = [
  ["Describe the work", "Tell us the city or ZIP code, property type, general scope, who can authorize the work and your preferred timing."],
  ["Confirm the details", "Before a job can proceed, confirm local coverage, provider acceptance, applicable credentials and insurance, timing, written scope and pricing."],
  ["Arrange the work", "Where verified local providers are available, the planned approach is to coordinate authorized work and the handover with them."],
] as const;
const contactHref = "mailto:" + SITE.contactEmail + "?subject=" + encodeURIComponent("Trusted Locksmith — Planned property access");

export default function Page() {
  return (
    <div className="kh-theme min-h-screen"><Nav/><main>
      <section className="kh-wrap grid items-center gap-10 py-16 lg:grid-cols-2">
        <div>
          <div className="kh-kicker">Property services</div>
          <h1 className="kh-heading mt-4">One contact for your property’s keys.</h1>
          <p className="mt-5 max-w-xl text-lg">Plan ahead for rekeys, scheduled smart-lock work and access changes. Keep the handover moving with a clearer next step.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a className="kh-primary rounded-full px-6 py-3 font-bold" href={contactHref}>Email us about property planning →</a>
            <Link className="rounded-full border border-slate-400 px-6 py-3 font-semibold" href="#who">Find your use case</Link>
          </div>
          <p className="mt-4 text-sm opacity-75">Opens your email app for general planning. Online property requests and appointments are not open. Coverage and scheduling must be confirmed before any commitment.</p>
        </div>
        <div className="overflow-hidden rounded-3xl"><img src={PAGE_VISUALS.propertyManagers.src} alt={PAGE_VISUALS.propertyManagers.alt} className="aspect-[4/3] w-full object-cover"/></div>
      </section>
      <section className="bg-white/75 py-16" id="who"><div className="kh-wrap">
        <h2 className="text-4xl font-black">Smarter access for the way you work.</h2>
        <div className="mt-9 grid gap-5 md:grid-cols-3">{audiences.map(([href,title,description])=>
          <Link key={href} href={href} className="kh-card rounded-2xl border p-7"><h3 className="text-xl font-bold">{title} →</h3><p className="mt-3 opacity-75">{description}</p></Link>
        )}</div>
      </div></section>
      <section className="kh-wrap py-16">
        <h2 className="text-4xl font-black">Local work, thoughtfully planned.</h2>
        <p className="mt-5 max-w-3xl text-lg">We are building a model for scheduled work with qualified independent locksmith partners across the United States. This is not nationwide live service: each location and job must have verified coverage before work can be arranged.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">{steps.map(([title,description],index)=>
          <article key={title} className="kh-card rounded-2xl border p-6"><span className="text-2xl font-black">{index+1}.</span><h3 className="mt-2 text-xl font-bold">{title}</h3><p className="mt-2 opacity-75">{description}</p></article>
        )}</div>
        <p className="mt-7 text-sm opacity-75">Never include door codes, passwords, private resident information or spare-key locations in an email. Do not make a property-access change without the necessary authority.</p>
      </section>
      <section className="bg-lime-100 py-14"><div className="kh-wrap flex flex-wrap items-center justify-between gap-6">
        <div><h2 className="text-3xl font-black">Planning the next handover?</h2><p className="mt-3 max-w-xl">Discuss the concept by email or explore scope, pricing and authorization in the FAQ. No bookings are accepted through this page.</p></div>
        <div className="flex flex-wrap gap-4"><a className="kh-primary rounded-full px-6 py-3 font-bold" href={contactHref}>Email us →</a><Link href="/faq" className="rounded-full border border-slate-400 px-6 py-3 font-semibold">Explore the FAQ →</Link></div>
      </div></section>
    </main><Footer/></div>
  );
}
