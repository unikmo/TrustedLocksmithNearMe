import Link from "next/link";
import { verifyCode, resendCode } from "./actions";

export const metadata = { title: "Verify email", robots: { index: false, follow: false } };

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; error?: string; notice?: string; next?: string }>;
}) {
  const { email, error, notice, next } = await searchParams;
  return (
    <div className="kh-theme flex min-h-screen items-center justify-center bg-ink px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-7">
        <h1 className="font-display text-3xl text-parchment">Verify your email</h1>
        <p className="mt-2 text-sm leading-6 text-parchment-dim">Enter the 6-digit code, or open the one-click link from the message.</p>
        {notice && <p className="mt-4 text-sm text-verdigris">{notice}</p>}
        {error && <p className="mt-4 text-sm text-ember">{error}</p>}
        <form action={verifyCode} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next ?? "/login"} />
          <label className="block text-sm">Email
            <input className="mt-2 w-full rounded-xl border border-line bg-surface-raised px-3 py-2" type="email" name="email" required defaultValue={email ?? ""} />
          </label>
          <label className="block text-sm">6-digit code
            <input className="mt-2 w-full rounded-xl border border-line bg-surface-raised px-3 py-2" name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required />
          </label>
          <button className="w-full rounded-full bg-brass px-4 py-3 text-sm font-semibold text-ink">Activate account</button>
        </form>
        <form action={resendCode} className="mt-4">
          <input type="hidden" name="email" value={email ?? ""} />
          <input type="hidden" name="next" value={next ?? ""} />
          <button className="text-sm text-brass underline">Send a new code</button>
        </form>
        <p className="mt-5 text-center text-xs text-parchment-dim"><Link href="/login" className="text-brass underline">Back to sign in</Link></p>
      </div>
    </div>
  );
}
