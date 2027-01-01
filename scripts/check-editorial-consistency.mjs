import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const file = (p) => readFileSync(p, "utf8");
const expected = {
  "src/app/page.tsx": ["Keys happen.", "A little foresight. A lot less drama."],
  "src/app/for-businesses/page.tsx": ["One contact for your property’s keys.", "Scheduled B2B property and turnover bookings"]
  , "src/app/keys-happen-live/page.tsx": ["Keys Happen Live — Brooklyn", "Leave with smarter keys.", "Event in development.", "This is not event registration", "Pocket-Pat Challenge", "Smart-lock demonstrations", "/keys-happen/empty-pockets.webp"]
  , "src/app/for-short-term-rentals/page.tsx": ["Smarter keys for every guest handover.", "Online property requests and appointments are not open."],
  "src/app/for-locksmiths/page.tsx": ["More jobs that fit. Less chasing leads."],
  "src/app/keys-happen/page.tsx": ["Your future self will thank you."],
  "src/app/pricing/page.tsx": ["An extra cushion?", "Proposed pilot · Enrollment not yet open"],
  "src/app/for-property-managers/page.tsx": ["Fewer tenant calls about keys."],
  "src/app/landlords/page.tsx": ["Fresh start. Fewer key dramas."],
  "src/app/for-real-estate-agents/page.tsx": ["A great closing deserves a smooth handover."],
  "src/app/services/page.tsx": ["Know the price. Lose the guesswork."],
  "src/app/locations/page.tsx": ["Your building has a postcode."],
  "src/app/about/page.tsx": ["Keys happen. Drama doesn't have to."],
  "src/app/trust-safety/page.tsx": ["Keys happen. Pressure shouldn't."],
  "src/app/partner-tech/page.tsx": ["Good jobs. Your choice.", "Your skills. Your schedule."],
  "src/app/contact/page.tsx": ["Something on your mind? Start here."],
  "src/app/how-it-works/page.tsx": ["Small plan. Big difference."],
  "src/app/concierge/page.tsx": ["Locked out? Check this first."],
  "src/app/[city]/page.tsx": ["More doors in", "Fewer locksmith headaches."],
  "src/app/[city]/[service]/page.tsx": ["Fresh tenant. Fresh keys."],
  "src/lib/b2b.ts": [
    "New tenant. Fresh keys. Fewer surprises.",
    "A whole portfolio. Fewer key headaches.",
    "One building. Many doors. A smarter key strategy.",
    "Fewer keys. More control.",
    "How much will those turnover keys really cost?",
    "The handover checklist you'll be glad you kept."
  ],
  "src/components/b2b/BusinessPage.tsx": ["Get the straight answers", "/faq"],
  "src/app/faq/page.tsx": ["The useful stuff, without the small print hunt.", "TSquare Ventures LLC", "24-hour"]
};
for(const [path,phrases] of Object.entries(expected)) {
  const text=file(path);
  for(const phrase of phrases) assert.ok(text.includes(phrase), `${path} is missing ${JSON.stringify(phrase)}`);
}
const home=file("src/app/page.tsx");
assert.ok(!home.includes('href="/property-portal"'), "Home must not promote the portal");
for (const asset of ["/brownstone-dog-keys-hero.png", "/keys-happen/empty-pockets.webp"]) assert.ok(home.includes(asset), "Keep campaign imagery");
assert.ok(file("src/app/nyc/page.tsx").includes("/keys-happen/nyc-brownstone-moment.webp"), "Keep NYC campaign imagery");
const nav=file("src/components/Nav.tsx");
for (const route of ["/for-businesses", "/keys-happen-live"]) assert.ok(nav.includes(route), `Navigation missing ${route}`);
assert.ok(!nav.includes("/property-portal"), "Public navigation must not promote the portal");
const config=file("next.config.ts");
assert.ok(!config.includes('source: "/pricing"'), "Pricing must remain public");
assert.ok(file("src/lib/business-only.ts").includes('"book"'), "Booking must stay closed");
assert.ok(file("src/lib/business-availability.ts").includes("false"), "Business intake must remain gated");

const wordCount = (value) => value.replace(/<[^>]+>/g, " ").replace(/\{[^}]+\}/g, " Place ").replace(/&apos;/g, "'").trim().split(/\s+/).filter(Boolean).length;
const publicFiles = [
  "src/app/page.tsx", "src/app/about/page.tsx", "src/app/faq/page.tsx", "src/app/how-it-works/page.tsx",
  "src/app/trust-safety/page.tsx", "src/app/contact/page.tsx", "src/app/pricing/page.tsx", "src/app/concierge/page.tsx",
  "src/app/for-businesses/page.tsx", "src/app/for-locksmiths/page.tsx", "src/app/for-property-managers/page.tsx",
  "src/app/for-real-estate-agents/page.tsx", "src/app/for-short-term-rentals/page.tsx", "src/app/landlords/page.tsx",
  "src/app/keys-happen/page.tsx", "src/app/keys-happen-live/page.tsx", "src/app/services/page.tsx",
  "src/app/locations/page.tsx", "src/app/partner-tech/page.tsx", "src/app/nyc/page.tsx", "src/app/property-portal/page.tsx",
  "src/app/providers/page.tsx", "src/lib/b2b.ts", "src/app/[city]/page.tsx", "src/app/[city]/[service]/page.tsx",
];
for (const path of publicFiles) {
  const text = file(path);
  for (const match of text.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)) {
    const heading = match[1].replace(/<br\s*\/?>/g, " ");
    if (heading.includes("{")) continue;
    assert.ok(wordCount(heading) < 10, `${path} headline must stay under 10 words: ${heading.trim()}`);
  }
  for (const match of text.matchAll(/(?:const title = |title: |\"title\": )\"([^\"]+)\"/g)) {
    if (match[1].includes("|") || match[1].includes("TLNM")) continue;
    assert.ok(wordCount(match[1]) < 10, `${path} title must stay under 10 words: ${match[1]}`);
  }
  for (const match of text.matchAll(/(?:answer:\s*|\"answer\":\s*)\"([^\"]+)\"/g)) {
    assert.ok(wordCount(match[1]) < 25, `${path} hero answer must stay under 25 words: ${match[1]}`);
  }
}
assert.ok(wordCount("More doors in Staten Island, NY. Fewer locksmith headaches.") < 10, "City headlines must stay under 10 words");
assert.ok(wordCount("Plan turnover and access work for buildings in Staten Island, NY. Coverage is checked by address.") < 25, "City hero answers must stay under 25 words");

const uiFiles = ["src/components/EmailContactForm.tsx", "src/app/api/contact/route.ts", "src/app/login/page.tsx", "src/app/signup/page.tsx", "src/lib/supabase/server.ts"];
for (const path of uiFiles) {
  const text = file(path).toLowerCase();
  for (const banned of ["email unavailable", "mail is not configured", "mail-not-configured", "message delivery is temporarily unavailable", "workspace authentication is configured"]) {
    assert.ok(!text.includes(banned), `${path} must not show ${banned}`);
  }
}
console.log(`Editorial consistency: ${Object.keys(expected).length} public templates and safety guards PASS`);
