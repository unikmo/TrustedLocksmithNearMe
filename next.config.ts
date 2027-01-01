import type { NextConfig } from "next";

const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }];
const privateSources = [
  "/login",
  "/sign-in",
  "/signup",
  "/property-manager",
  "/property-manager/:path*",
  "/property-portal",
  "/property-portal/:path*",
  "/admin",
  "/admin/:path*",
  "/provider",
  "/provider/:path*",
  "/providers/claim",
  "/providers/register",
  "/auth/:path*",
  "/verify",
  "/verify/:path*",
  "/api/:path*",
  "/checkout",
  "/checkout/:path*",
];

const nextConfig: NextConfig = {
  serverExternalPackages: ["mysql2"],
  async redirects() {
    return [
      { source: "/book", destination: "/business-enquiry", permanent: false },
      { source: "/book/:path*", destination: "/business-enquiry", permanent: false },
    ];
  },
  async headers() {
    return privateSources.map((source) => ({ source, headers: noindex }));
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "unsplash.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "**.wikimedia.org" },
      { protocol: "https", hostname: "**.wikipedia.org" },
    ],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
