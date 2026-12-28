import type { MetadataRoute } from "next";
import { B2B_AREAS, B2B_PATHS } from "@/lib/b2b";
import { SITE_URL } from "@/lib/site";

const PUBLIC_ALLOW = [
  "/$",
  "/nyc",
  "/keys-happen",
  "/keys-happen-live",
  "/pricing",
  "/concierge",
  "/for-businesses",
  "/for-locksmiths",
  "/for-short-term-rentals",
  "/terms",
  "/privacy",
  "/about",
  "/cookies",
  "/_next/",
  ...B2B_PATHS.filter(Boolean),
  ...B2B_AREAS.filter((area) => area.indexed).flatMap((area) => [`/${area.slug}`, `/${area.slug}/turnover-rekeying`]),
];

const PRIVATE_DISALLOW = [
  "/admin",
  "/admin/",
  "/provider",
  "/provider/",
  "/property-portal",
  "/property-portal/",
  "/property-manager",
  "/sign-in",
  "/login",
  "/signup",
  "/api",
  "/api/",
  "/app",
  "/auth/",
  "/checkout",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Claude-SearchBot", "Claude-User", "Googlebot", "Bingbot"],
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
      { userAgent: "*", allow: PUBLIC_ALLOW, disallow: PRIVATE_DISALLOW },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
