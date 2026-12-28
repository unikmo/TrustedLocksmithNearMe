import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { SITE_URL } from "@/lib/site";

type Props = { title: string; description: string; path: string; eyebrow?: string; answer: string; sections: ReadonlyArray<readonly [string, string]>; faq?: ReadonlyArray<readonly [string, string]>; children?: React.ReactNode; guide?: boolean };
export function BusinessPage({ title, description, path, eyebrow = "Keys happen. Stay a step ahead.", answer, sections, faq = [], children, guide = false }: Props) {
  const url = `${SITE_URL}${path}`;
  const schema = [
    { "@context": "https://schema.org", "@type": guide ? "Article" : "WebPage", "@id": `${url}#page`, url, name: title, headline: title, description, inLanguage: "en-US", isPartOf: { "@id": `${SITE_URL}/#website` }, about: { "@type": "Thing", name: title }, audience: { "@type": "Audience", audienceType: "Property managers, landlords, real-estate professionals and short-term rental operators" }, publisher: { "@id": `${SITE_URL}/#organization` }, ...(guide ? { author: { "@id": `${SITE_URL}/#organization` } } : {}) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Trusted Locksmith", item: SITE_URL }, { "@type": "ListItem", position: 2, name: title, item: url }] },
    ...(faq.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] : []),
  ];
  return <div className="kh-theme flex min-h-screen flex-col"><a href="#main" className="sr-only focus:not-sr-only focus:bg-brass focus:p-4 focus:text-ink">Skip to content</a><Nav /><main id="main" className="flex-1">
    {schema.map((s, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s).replace(/</g, "\\u003c") }} />)}
    <section className="border-b border-line/70 py-14 sm:py-20"><div className="mx-auto max-w-[1180px] px-6 sm:px-8 lg:px-10"><div className="eyebrow">{eyebrow}</div><h1 className="mt-5 max-w-4xl font-display text-4xl leading-tight tracking-tight sm:text-6xl">{title}</h1><p className="mt-6 max-w-3xl text-lg leading-8 text-parchment-dim">{answer}</p><div className="mt-8 flex flex-wrap gap-4">{path === "/faq" || path === "/how-it-works" || path === "/about" || path === "/trust-safety" ? <><Link href="/keys-happen" className="inline-flex min-h-12 items-center justify-center rounded-full bg-brass px-7 py-3 font-semibold text-ink">Make my free plan →</Link><Link href="/for-businesses" className="inline-flex min-h-12 items-center justify-center rounded-full border border-line px-7 py-3">Explore business options →</Link></> : <><Link href="/for-businesses" className="inline-flex min-h-12 items-center justify-center rounded-full bg-brass px-7 py-3 font-semibold text-ink">Explore property planning →</Link><Link href="/faq" className="inline-flex min-h-12 items-center justify-center rounded-full border border-line px-7 py-3">How does it work? →</Link></>}</div></div></section>
    <div className="mx-auto max-w-[1180px] space-y-12 px-6 py-12 sm:px-8 sm:py-16 lg:px-10">{sections.map(([heading, body], i) => <section key={heading} className="grid gap-5 border-b border-line/60 pb-10 md:grid-cols-[.7fr_1.3fr]"><div><span className="font-mono text-xs text-brass">0{i + 1}</span><h2 className="mt-3 font-display text-3xl">{heading}</h2></div><div className="max-w-2xl"><p className="leading-8 text-parchment-dim">{body}</p></div></section>)}{children}
    {faq.length > 0 && <section><h2 className="font-display text-3xl">The details you actually want.</h2><div className="mt-6 divide-y divide-line">{faq.map(([q, a]) => <details key={q} className="py-5"><summary className="cursor-pointer text-lg font-medium">{q}</summary><p className="mt-4 max-w-3xl leading-7 text-parchment-dim">{a}</p></details>)}</div></section>}
    <aside className="rounded-2xl border border-line bg-surface p-6"><h2 className="font-display text-2xl">Still curious? The details are worth a look.</h2><p className="mt-2 text-sm leading-6 text-parchment-dim">Explore practical answers, real price boundaries and what is—or is not—available yet.</p><Link href="/faq" className="mt-4 inline-flex min-h-11 items-center font-semibold text-brass underline">Get the straight answers →</Link></aside><nav aria-label="Further reading" className="flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-6 text-sm text-brass">
      {path !== "/services" && <Link href="/services" className="underline">Services & prices</Link>}
      {path !== "/how-it-works" && <Link href="/how-it-works" className="underline">How it works</Link>}
      {path !== "/faq" && <Link href="/faq" className="underline">FAQ</Link>}
    </nav></div>
  </main><Footer /></div>;
}
