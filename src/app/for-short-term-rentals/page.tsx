import { BusinessPage } from "@/components/b2b/BusinessPage";
import { businessMetadata } from "@/lib/b2b";
const page = {
  title: "Smarter keys for every guest handover.",
  description: "Plan scheduled smart-lock setup, guest access and rekeys for short-term rental properties.",
  answer: "Check-outs, check-ins and cleaning schedules leave little time for key confusion. Plan compatible smart-lock work and access changes around the turnover calendar.",
  sections: [
    ["Start with the door and the rules.", "Confirm the owner has authorized changes and that the property or building permits the intended hardware. Check door fit and lock compatibility."],
    ["Think ahead about guest access.", "Plan how temporary guest access will be issued and retired, who needs access between stays, and what the backup plan is. Keep access codes and private guest details out of email."],
    ["Coordinate around the turnover.", "Describe the work and preferred timing. Written scope, pricing and verified qualified local provider availability must be confirmed before any work is arranged."],
    ["Planning only.", "Online property requests and appointments are not open. Visit property services for general email contact."],
  ],
} as const;
export const metadata = businessMetadata(page.title, page.description, "/for-short-term-rentals");
export default function Page() { return <BusinessPage {...page} path="/for-short-term-rentals" />; }
