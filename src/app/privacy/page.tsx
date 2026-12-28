import type { Metadata } from "next";
import { LegalDoc, LegalSection } from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How TSquare Ventures LLC and Trusted Locksmith handle account, Digital Access, property-access, marketplace, and provider information.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <LegalDoc title="Privacy Policy" lastUpdated="November 19, 2026">\n      <LegalSection title="Free Keys Happen planner"><p>The free planner uses predefined contact and help categories, not free-text access information. Creating or previewing the card does not send its choices to TLNM or save them in a TLNM account. When you use your device’s sharing function, the information is transferred by the selected app or browser feature under that provider’s privacy terms. The printed or exported card remains under your control.</p></LegalSection>
      <LegalSection title="1. Operator and information we collect"><p>Trusted Locksmith is operated by TSquare Ventures LLC, a Wyoming limited liability company (filing ID 2026-002072750). Independent participating providers perform field locksmith work. We may collect account information, Digital Access records, trusted-contact information, reference photos, service-request details, property-manager and brokerage information, provider onboarding and job-response information, transaction records, and technical/security data needed to operate the Service.</p></LegalSection>
      <LegalSection title="2. Digital Access sensitive information"><p>Where secret storage is enabled, sensitive text such as a lockbox or keypad code is encrypted by the Trusted Locksmith application server before the resulting ciphertext is persisted to the database. The server-side encryption key is not stored in the application database. Private reference photos are stored separately in a non-public storage bucket and are presented through short-lived signed access. We do not describe this design as zero-knowledge or end-to-end encryption.</p></LegalSection>
      <LegalSection title="3. Trusted contacts"><p>A trusted contact may be recorded as a spare-key holder, emergency contact, or person who can authorize access. Recording a trusted contact does not by itself grant that person access to the member&apos;s Digital Access secrets.</p></LegalSection>
      <LegalSection title="4. How information is used"><p>Information is used to operate accounts, provide self-resolution access tools, route locksmith requests, administer audits, property-manager and brokerage workflows, provider claims and memberships, support transactions, investigate incidents and disputes, secure the platform, and meet legal obligations.</p></LegalSection>
      <LegalSection title="5. Information shared with providers"><p>Before acceptance, provider-visible information should be limited to what is reasonably necessary to evaluate a job. After acceptance, Trusted Locksmith may provide details reasonably necessary to perform that service. Providers do not receive standing access to Digital Access secrets or unrelated customer records. Audit providers submit their report through Trusted Locksmith rather than receiving authority to sell follow-up work in the home.</p></LegalSection>
      <LegalSection title="6. Vendors"><p>TSquare Ventures LLC may use hosting, authentication, storage, communications, analytics, and payment vendors to operate Trusted Locksmith. Information is shared with those vendors only as appropriate for their role and subject to applicable requirements.</p></LegalSection>
      <LegalSection title="7. Security"><p>Trusted Locksmith uses technical and organizational controls intended to reduce unauthorized access, alteration, or loss. Product security claims should reflect controls actually deployed in production. No system can guarantee absolute security.</p></LegalSection>
      <LegalSection title="8. Retention and rights"><p>Information is retained as reasonably necessary for operations, transactions, safety, disputes, and legal obligations. Depending on applicable law, users may have rights to request access, correction, deletion, or a copy of certain personal information.</p></LegalSection>
      <LegalSection title="9. Contact"><p>Use the <a href="/contact" className="text-brass underline">contact page</a> for privacy questions, access, correction or deletion requests. Identify the relevant account or request without including passwords or property-access codes. The company and postal contact details appear above.</p></LegalSection>
    </LegalDoc>
  );
}
