import "server-only";
import { createHash, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import {
  consumeVerification,
  deleteSession,
  findAccountByEmail,
  findOpenVerificationByAccount,
  findSessionAccount,
  findVerificationByTokenHash,
  insertAccount,
  insertSession,
  insertVerification,
  markAccountVerified,
  type AccountRecord,
} from "@/lib/hosteurope-db";
import { sendVerificationEmail } from "@/lib/mailer";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { SITE_URL } from "@/lib/site";

export { SESSION_COOKIE };
const SESSION_DAYS = 14;
const VERIFY_HOURS = 24;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  emailVerified: boolean;
};

function hashToken(value: string) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(password, salt, 64);
  const prev = Buffer.from(hash, "hex");
  return prev.length === next.length && timingSafeEqual(prev, next);
}

function toSessionUser(account: AccountRecord): SessionUser {
  return {
    id: account.id,
    email: account.email,
    name: account.fullName,
    role: account.role,
    emailVerified: account.emailVerified,
  };
}

async function issueVerification(account: AccountRecord) {
  const token = randomBytes(32).toString("base64url");
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const expiresAt = new Date(Date.now() + VERIFY_HOURS * 60 * 60 * 1000).toISOString();
  await insertVerification({
    accountId: account.id,
    tokenHash: hashToken(token),
    codeHash: hashToken(code),
    expiresAt,
  });
  const verifyUrl = `${SITE_URL}/verify/${encodeURIComponent(token)}`;
  try {
    await sendVerificationEmail({ to: account.email, name: account.fullName, verifyUrl, code });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown";
    console.error("verification-mail-failed", message);
  }
  return { token, code };
}

export async function registerAccount(input: {
  email: string;
  password: string;
  fullName: string;
  companyName?: string;
  role: "property_business" | "provider";
}) {
  const email = input.email.trim().toLowerCase();
  const existing = await findAccountByEmail(email);
  if (existing) return { ok: false as const, error: "An account with this email already exists." };
  const account = await insertAccount({
    email,
    passwordHash: hashPassword(input.password),
    fullName: input.fullName.trim(),
    companyName: (input.companyName ?? "").trim(),
    role: input.role,
  });
  await issueVerification(account);
  return { ok: true as const, account };
}

export async function resendVerification(email: string) {
  const account = await findAccountByEmail(email.trim().toLowerCase());
  if (!account || account.emailVerified) return;
  await issueVerification(account);
}

export async function verifyAccountToken(token: string) {
  const record = await findVerificationByTokenHash(hashToken(token));
  if (!record || record.consumedAt || new Date(record.expiresAt).getTime() < Date.now()) return null;
  await consumeVerification(record.id);
  await markAccountVerified(record.accountId);
  return record.accountId;
}

export async function verifyAccountCode(email: string, code: string) {
  const account = await findAccountByEmail(email.trim().toLowerCase());
  if (!account) return false;
  const record = await findOpenVerificationByAccount(account.id);
  if (!record || new Date(record.expiresAt).getTime() < Date.now()) return false;
  const expected = Buffer.from(record.codeHash, "hex");
  const actual = Buffer.from(hashToken(code.trim()), "hex");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
  await consumeVerification(record.id);
  await markAccountVerified(account.id);
  return true;
}

export async function createSession(accountId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await insertSession({ accountId, tokenHash: hashToken(token), expiresAt: expiresAt.toISOString() });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await deleteSession(hashToken(token));
  store.delete(SESSION_COOKIE);
}

export async function getSessionUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const account = await findSessionAccount(hashToken(token));
  return account ? toSessionUser(account) : null;
}

export async function getVerifiedUser() {
  const user = await getSessionUser();
  if (!user?.emailVerified) return null;
  return user;
}

export async function authenticate(email: string, password: string) {
  const account = await findAccountByEmail(email.trim().toLowerCase());
  if (!account || !verifyPassword(password, account.passwordHash)) {
    return { ok: false as const, error: "Email or password is incorrect." };
  }
  if (!account.emailVerified) {
    return { ok: false as const, error: "Verify your email before signing in.", unverified: true as const, email: account.email };
  }
  await createSession(account.id);
  return { ok: true as const, account };
}
