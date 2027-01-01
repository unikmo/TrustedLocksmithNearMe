import { BusinessPage } from "@/components/b2b/BusinessPage";
import { businessMetadata } from "@/lib/b2b";
const page = {
  title: "Fewer tenant calls about keys.",
  description: "Plan tenant changes, scheduled rekeys and smart-lock access updates with clearer authorization and handovers.",
  answer: "Plan tenant changes, rekeys and access updates before the next handover.",
  sections: [
    ["Every building. One clearer next step.", "List the buildings, affected units and authorized site contact. Identify the doors, lock types and general work needed."],
    ["Turn the next turnover into a routine.", "Plan compatible rekeys, lock changes and smart-lock work around possession and move-in dates. Obtain the necessary approvals before any changes."],
    ["Less guessing after the job.", "Confirm scope, written pricing, qualified local provider availability and timing before authorizing work. Agree how keys and access will be handed over."],
    ["Start with planning.", "Online property requests and appointments are not open. Explore property services for general email contact; never share private resident details or access codes."],
  ],
} as const;
export const metadata = businessMetadata(page.title, page.description, "/for-property-managers");
export default function Page() { return <BusinessPage {...page} path="/for-property-managers" />; }
