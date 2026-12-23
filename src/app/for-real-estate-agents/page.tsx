import { BusinessPage } from "@/components/b2b/BusinessPage";
import { businessMetadata } from "@/lib/b2b";
const page = {
  title: "A great closing deserves a smooth handover.",
  description: "Plan smart-lock upgrades, rekeys and access changes around listings, move-ins and real estate handovers.",
  answer: "The deal is done. The keys should feel like the easy part. Plan access ahead of a listing, closing or move-in with the property owner's permission.",
  sections: [
    ["Before the congratulations.", "Identify the property, lock types, authorized property owner or instructing party and preferred timing."],
    ["The right key. The right new chapter.", "Explore rekeying compatible, serviceable cylinders and installing suitable smart locks. Verify door fit, ownership permission and backup access before choosing work."],
    ["A fresh start for the buyer.", "Discuss a rekey or smart-lock upgrade as part of the handover plan. Gift vouchers are not available yet."],
    ["No last-minute surprises.", "Confirm written scope, price, verified local provider availability and timing before promising work to a buyer or seller. Online property requests and appointments are not open."],
  ],
} as const;
export const metadata = businessMetadata(page.title, page.description, "/for-real-estate-agents");
export default function Page() { return <BusinessPage {...page} path="/for-real-estate-agents" />; }
