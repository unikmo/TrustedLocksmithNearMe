import Link from "next/link";


const POPULAR_LOCATIONS = [
  ["Brooklyn", "/brooklyn-ny"],
  ["New York City", "/new-york-ny"],
  ["Manhattan", "/manhattan-ny"],
  ["Queens", "/queens-ny"],
  ["Boston", "/boston-ma"],
  ["Cambridge", "/cambridge-ma"],
  ["Newton", "/newton-ma"],
  ["Jersey City", "/jersey-city-nj"],
  ["Newark, NJ", "/newark-nj"],
  ["Philadelphia", "/philadelphia-pa"],
  ["Stamford", "/stamford-ct"],
  ["Wilmington", "/wilmington-de"],
] as const;

export function Footer() {
  return (
    <footer className="border-t border-line/70 bg-void">
      <div className="mx-auto max-w-[1180px] px-6 py-9 sm:px-8 lg:px-10">
        <div className="grid gap-8 md:grid-cols-[1.45fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-3 font-display text-xl font-medium text-parchment">
              <span className="text-2xl font-black tracking-tighter">TLNM<span className="text-brass">/</span></span>
              <span className="text-sm">Trusted Locksmith</span>
            </Link>
            <p className="mt-4 max-w-sm text-[15px] leading-6 text-parchment-dim">
              Keys happen. Keep life moving. Plan smarter access at home and across properties. Independent participating providers perform field locksmith work where coverage is confirmed.
            </p>
            <p className="mt-3 max-w-sm text-[13px] leading-6 text-parchment-dim">
              Operated by TSquare Ventures LLC, a Wyoming limited liability company (filing ID 2026-002072750). Contact the team through the contact page.
            </p>
          </div>

          <FooterColumn
            title="Explore"
            links={[
              { label: "Keys Happen NYC", href: "/nyc" },
              { label: "Property services", href: "/for-businesses" },
              { label: "Keys Happen Live", href: "/keys-happen-live" },
              { label: "Free Keys Happen Plan", href: "/keys-happen" },
              { label: "Membership proposal", href: "/pricing" },
              { label: "Digital concierge", href: "/concierge" },
              { label: "Services & prices", href: "/services" },
              { label: "How it works", href: "/how-it-works" },
              { label: "FAQ", href: "/faq" },
              { label: "Trust & safety", href: "/trust-safety" },
            ]}
          />
          <FooterColumn
            title="For businesses & providers"
            links={[
              { label: "About", href: "/about" },
              { label: "For locksmiths", href: "/for-locksmiths" },
              { label: "Property managers", href: "/for-property-managers" },
              { label: "Real estate agents", href: "/for-real-estate-agents" },
              { label: "Short-term rental operators", href: "/for-short-term-rentals" },
              { label: "Contact", href: "/contact" },
            ]}
          />
        </div>

        <div className="mt-8 border-t border-line/70 pt-6">
          <div className="font-mono text-[10px] uppercase tracking-[.14em] text-parchment-dim">Location guides only · not confirmed service coverage</div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {POPULAR_LOCATIONS.map(([label, href]) => (
              <Link key={href} href={href} className="text-parchment-dim transition hover:text-parchment">{label}</Link>
            ))}
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 border-t border-line/70 pt-5 text-sm text-parchment-dim sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; {new Date().getFullYear()} TSquare Ventures LLC · Trusted Locksmith</span>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/privacy" className="hover:text-parchment">Privacy</Link>
            <Link href="/terms" className="hover:text-parchment">Terms</Link>
            <Link href="/cookies" className="hover:text-parchment">Cookies</Link>
            <Link href="/contact" className="hover:text-parchment">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <div className="font-mono text-[11px] uppercase tracking-[.14em] text-parchment-dim">{title}</div>
      <ul className="mt-4 space-y-3 text-[15px]">
        {links.map((link) => (
          <li key={link.href}><Link href={link.href} className="text-parchment-dim transition hover:text-parchment">{link.label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
