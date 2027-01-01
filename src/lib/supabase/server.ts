import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { destroySession, getVerifiedUser } from "@/lib/account-auth";

type CookieToSet = { name: string; value: string; options: CookieOptions };

export function hasSupabaseConfig() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

function unavailableQuery() {
  const result = Promise.resolve({ data: null, error: { message: "Workspace records are stored on this host." } });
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

async function localAuth() {
  const user = await getVerifiedUser();
  return {
    getUser: async () => ({
      data: {
        user: user
          ? { id: user.id, email: user.email, user_metadata: { full_name: user.name } }
          : null,
      },
      error: null,
    }),
    signInWithPassword: async () => ({ data: { user: null, session: null }, error: { message: "Use the sign-in form." } }),
    signUp: async () => ({ data: { user: null, session: null }, error: { message: "Use the registration form." } }),
    signOut: async () => {
      await destroySession();
      return { error: null };
    },
    exchangeCodeForSession: async () => ({ error: { message: "Use the email verification link." } }),
  };
}

function unconfiguredClient(auth: Awaited<ReturnType<typeof localAuth>>) {
  return {
    auth,
    from: () => unavailableQuery(),
    rpc: async () => ({ data: null, error: { message: "Workspace records are stored on this host." } }),
  };
}

export async function createClient() {
  const cookieStore = await cookies();
  const auth = await localAuth();
  if (!hasSupabaseConfig()) return unconfiguredClient(auth) as never;

  const client = createServerClient(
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
  return new Proxy(client, {
    get(target, prop, receiver) {
      if (prop === "auth") return auth;
      return Reflect.get(target, prop, receiver);
    },
  });
}
