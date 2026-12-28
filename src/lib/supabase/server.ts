import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

type CookieToSet = { name: string; value: string; options: CookieOptions };

export function hasSupabaseConfig() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

function unavailableQuery() {
  const result = Promise.resolve({ data: null, error: { message: "Supabase is not configured." } });
  const query: Record<string, unknown> = {
    select: () => query,
    insert: () => query,
    update: () => query,
    eq: () => query,
    order: () => query,
    limit: () => query,
    maybeSingle: () => result,
    single: () => result,
    then: result.then.bind(result),
  };
  return query;
}

function unconfiguredClient() {
  return {
    auth: {
      getUser: async () => ({ data: { user: null }, error: null }),
      signInWithPassword: async () => ({ data: { user: null, session: null }, error: { message: "Sign-in is unavailable until workspace authentication is configured." } }),
      signUp: async () => ({ data: { user: null, session: null }, error: { message: "Sign-up is unavailable until workspace authentication is configured." } }),
      signOut: async () => ({ error: null }),
    },
    from: () => unavailableQuery(),
    rpc: async () => ({ data: null, error: { message: "Supabase is not configured." } }),
  };
}

export async function createClient() {
  const cookieStore = await cookies();
  if (!hasSupabaseConfig()) return unconfiguredClient() as never;


  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component — safe to ignore when middleware
            // is refreshing the session.
          }
        },
      },
    }
  );
}
