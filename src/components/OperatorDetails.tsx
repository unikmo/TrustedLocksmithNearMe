import Link from "next/link";
import { SITE } from "@/lib/site";

export function OperatorDetails() {
  return <section aria-label="Company and contact details" className="mt-8 rounded-xl border border-line p-5 text-sm leading-6 text-parchment-dim">
    <h2 className="font-medium text-parchment">{SITE.operatorName}</h2>
    <p>Wyoming limited liability company · Filing ID {SITE.operatorFilingId}</p>
    <address className="not-italic">{SITE.registeredAddress}</address>
    <p className="mt-2">Independent participating providers perform field locksmith work. TSquare Ventures LLC operates the platform.</p>
    <p className="mt-2"><Link href="/contact" className="text-brass underline">Contact page</Link> · Company, support and privacy enquiries</p>
  </section>;
}
