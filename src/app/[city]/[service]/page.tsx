import { notFound } from "next/navigation";
import { B2B_AREAS, B2B_SERVICES, businessMetadata } from "@/lib/b2b";
import { BusinessPage } from "@/components/b2b/BusinessPage";
export const dynamicParams = false;
export function generateStaticParams() { return B2B_AREAS.map(a=>({city:a.slug,service:"turnover-rekeying"})); }
export async function generateMetadata({params}:{params:Promise<{city:string;service:string}>}) {const {city,service}=await params;const a=B2B_AREAS.find(a=>a.slug===city);return a&&service==="turnover-rekeying"?{...businessMetadata(`Tenant Turnover Rekeying in ${a.name}`,`Rental-property turnover rekey enquiries in ${a.name}. Standard cylinder pricing and scope; address-specific coverage confirmation required.`,`/${city}/${service}`),robots:{index:a.indexed,follow:true}}:{};}
export default async function LocalRekey({params}:{params:Promise<{city:string;service:string}>}){const {city,service}=await params;const a=B2B_AREAS.find(a=>a.slug===city);if(!a||service!=="turnover-rekeying")notFound();const s=B2B_SERVICES["turnover-rekeying"];return <BusinessPage {...s} title="Fresh tenant. Fresh keys." path={`/${city}/${service}`} answer={`Plan the turnover rekey for ${a.name} before handover day.`} />;}
