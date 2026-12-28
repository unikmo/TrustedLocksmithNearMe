import type { MetadataRoute } from "next";
import { B2B_AREAS, B2B_PATHS } from "@/lib/b2b";
import { SITE_URL } from "@/lib/site";

const CONTENT_UPDATED = new Date("2026-12-28T00:00:00Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    ...B2B_PATHS,
    "/nyc",
    "/keys-happen-live",
    "/for-short-term-rentals",
    "/keys-happen",
    "/pricing",
    "/for-businesses",
    "/for-locksmiths",
    "/concierge",
    "/terms",
    "/privacy",
    "/cookies",
    ...B2B_AREAS.filter((area) => area.indexed).map((area) => `/${area.slug}`),
    ...B2B_AREAS.filter((area) => area.indexed).map((area) => `/${area.slug}/turnover-rekeying`),
  ];
  return [...new Set(routes)].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: CONTENT_UPDATED,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : path === "/keys-happen" ? 0.95 : path === "/for-businesses" || path === "/for-locksmiths" ? 0.9 : 0.7,
  }));
}
