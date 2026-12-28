export const NOINDEX_HEADER = "noindex, nofollow, noarchive";
export const NOINDEX_META = { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } } as const;

export const PRIVATE_PATH_PREFIXES = [
  "/admin",
  "/provider",
  "/property-portal",
  "/property-manager",
  "/sign-in",
  "/login",
  "/signup",
  "/auth",
  "/api",
  "/app",
  "/checkout",
] as const;

export function isPrivatePath(pathname: string) {
  return PRIVATE_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
