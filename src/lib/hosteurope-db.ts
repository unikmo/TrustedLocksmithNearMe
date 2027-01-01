import "server-only";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export type PropertyServiceRequest = {
  id: string;
  name: string;
  email: string;
  company: string;
  serviceArea: string;
  serviceType: string;
  units: number;
  cylinders: number;
  scheduledFor: string;
  notes: string;
  amountCents: number;
  status: string;
  stripeSessionId: string | null;
};

export type LiveInquiry = {
  id: string;
  kind: "rsvp" | "sponsor";
  name: string;
  email: string;
  organization: string;
  packageId: string | null;
  notes: string;
  amountCents: number;
  status: string;
  stripeSessionId: string | null;
};

export type PartnerApplication = {
  id: string;
  name: string;
  email: string;
  businessName: string;
  serviceArea: string;
  licenseInfo: string;
  notes: string;
  status: string;
};

const SQLITE_SCHEMA = `
CREATE TABLE IF NOT EXISTS property_service_requests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT NOT NULL,
  service_area TEXT NOT NULL,
  service_type TEXT NOT NULL,
  units INTEGER NOT NULL,
  cylinders INTEGER NOT NULL,
  scheduled_for TEXT NOT NULL,
  notes TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL,
  stripe_session_id TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS live_inquiries (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  organization TEXT NOT NULL,
  package_id TEXT,
  notes TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL,
  stripe_session_id TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS partner_applications (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  business_name TEXT NOT NULL,
  service_area TEXT NOT NULL,
  license_info TEXT NOT NULL,
  notes TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  company TEXT NOT NULL,
  service_area TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  role TEXT NOT NULL,
  email_verified INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS email_verifications (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`;

const MYSQL_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS property_service_requests (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    email VARCHAR(191) NOT NULL,
    company VARCHAR(191) NOT NULL,
    service_area VARCHAR(191) NOT NULL,
    service_type VARCHAR(64) NOT NULL,
    units INT NOT NULL,
    cylinders INT NOT NULL,
    scheduled_for VARCHAR(32) NOT NULL,
    notes TEXT NOT NULL,
    amount_cents INT NOT NULL,
    status VARCHAR(32) NOT NULL,
    stripe_session_id VARCHAR(191),
    created_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS live_inquiries (
    id VARCHAR(64) PRIMARY KEY,
    kind VARCHAR(32) NOT NULL,
    name VARCHAR(191) NOT NULL,
    email VARCHAR(191) NOT NULL,
    organization VARCHAR(191) NOT NULL,
    package_id VARCHAR(64),
    notes TEXT NOT NULL,
    amount_cents INT NOT NULL,
    status VARCHAR(32) NOT NULL,
    stripe_session_id VARCHAR(191),
    created_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS partner_applications (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    email VARCHAR(191) NOT NULL,
    business_name VARCHAR(191) NOT NULL,
    service_area VARCHAR(191) NOT NULL,
    license_info TEXT NOT NULL,
    notes TEXT NOT NULL,
    status VARCHAR(32) NOT NULL,
    created_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(191) NOT NULL,
    email VARCHAR(191) NOT NULL,
    topic VARCHAR(64) NOT NULL,
    message TEXT NOT NULL,
    company VARCHAR(191) NOT NULL,
    service_area VARCHAR(191) NOT NULL,
    created_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS accounts (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(191) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(191) NOT NULL,
    company_name VARCHAR(191) NOT NULL,
    role VARCHAR(32) NOT NULL,
    email_verified TINYINT NOT NULL,
    created_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS email_verifications (
    id VARCHAR(64) PRIMARY KEY,
    account_id VARCHAR(64) NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    code_hash VARCHAR(64) NOT NULL,
    expires_at VARCHAR(40) NOT NULL,
    consumed_at VARCHAR(40),
    created_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id VARCHAR(64) PRIMARY KEY,
    account_id VARCHAR(64) NOT NULL,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    expires_at VARCHAR(40) NOT NULL,
    created_at VARCHAR(40) NOT NULL
  )`,
];

type MysqlPool = {
  query: (sql: string, params?: unknown[]) => Promise<[unknown, unknown]>;
};

let sqlite: DatabaseSync | null = null;
let mysqlPool: MysqlPool | null = null;
let mysqlReady: Promise<void> | null = null;

function mysqlConfigured() {
  return Boolean(
    process.env.MYSQL_HOST?.trim() &&
      process.env.MYSQL_USER?.trim() &&
      process.env.MYSQL_DATABASE?.trim(),
  );
}

function sqlitePath() {
  const configured = process.env.TLNM_SQLITE_PATH?.trim();
  if (configured) return configured;
  return resolve(/* turbopackIgnore: true */ process.cwd(), "data", "tlnm.sqlite");
}

function getSqlite() {
  if (sqlite) return sqlite;
  const path = sqlitePath();
  mkdirSync(dirname(path), { recursive: true });
  sqlite = new DatabaseSync(path);
  sqlite.exec(SQLITE_SCHEMA);
  return sqlite;
}

async function getMysql() {
  if (!mysqlConfigured()) return null;
  if (!mysqlPool) {
    const mysql = await import("mysql2/promise");
    mysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD || "",
      database: process.env.MYSQL_DATABASE,
      port: Number(process.env.MYSQL_PORT || 3306),
      waitForConnections: true,
      connectionLimit: 4,
    }) as unknown as MysqlPool;
  }
  if (!mysqlReady) {
    mysqlReady = (async () => {
      for (const statement of MYSQL_SCHEMA) {
        await mysqlPool!.query(statement);
      }
    })();
  }
  await mysqlReady;
  return mysqlPool;
}

function id() {
  return crypto.randomUUID();
}

function now() {
  return new Date().toISOString();
}

export async function insertPropertyServiceRequest(input: Omit<PropertyServiceRequest, "id" | "status" | "stripeSessionId">) {
  const record: PropertyServiceRequest = { ...input, id: id(), status: "pending_payment", stripeSessionId: null };
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query(
      "INSERT INTO property_service_requests (id,name,email,company,service_area,service_type,units,cylinders,scheduled_for,notes,amount_cents,status,stripe_session_id,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      [record.id, record.name, record.email, record.company, record.serviceArea, record.serviceType, record.units, record.cylinders, record.scheduledFor, record.notes, record.amountCents, record.status, record.stripeSessionId, now()],
    );
    return record;
  }
  getSqlite()
    .prepare(
      "INSERT INTO property_service_requests (id,name,email,company,service_area,service_type,units,cylinders,scheduled_for,notes,amount_cents,status,stripe_session_id,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    )
    .run(record.id, record.name, record.email, record.company, record.serviceArea, record.serviceType, record.units, record.cylinders, record.scheduledFor, record.notes, record.amountCents, record.status, record.stripeSessionId, now());
  return record;
}

export async function insertLiveInquiry(input: Omit<LiveInquiry, "id" | "status" | "stripeSessionId">) {
  const record: LiveInquiry = {
    ...input,
    id: id(),
    status: input.kind === "sponsor" ? "pending_payment" : "received",
    stripeSessionId: null,
  };
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query(
      "INSERT INTO live_inquiries (id,kind,name,email,organization,package_id,notes,amount_cents,status,stripe_session_id,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
      [record.id, record.kind, record.name, record.email, record.organization, record.packageId, record.notes, record.amountCents, record.status, record.stripeSessionId, now()],
    );
    return record;
  }
  getSqlite()
    .prepare(
      "INSERT INTO live_inquiries (id,kind,name,email,organization,package_id,notes,amount_cents,status,stripe_session_id,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
    )
    .run(record.id, record.kind, record.name, record.email, record.organization, record.packageId, record.notes, record.amountCents, record.status, record.stripeSessionId, now());
  return record;
}

export async function insertPartnerApplication(input: Omit<PartnerApplication, "id" | "status">) {
  const record: PartnerApplication = { ...input, id: id(), status: "received" };
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query(
      "INSERT INTO partner_applications (id,name,email,business_name,service_area,license_info,notes,status,created_at) VALUES (?,?,?,?,?,?,?,?,?)",
      [record.id, record.name, record.email, record.businessName, record.serviceArea, record.licenseInfo, record.notes, record.status, now()],
    );
    return record;
  }
  getSqlite()
    .prepare(
      "INSERT INTO partner_applications (id,name,email,business_name,service_area,license_info,notes,status,created_at) VALUES (?,?,?,?,?,?,?,?,?)",
    )
    .run(record.id, record.name, record.email, record.businessName, record.serviceArea, record.licenseInfo, record.notes, record.status, now());
  return record;
}

export async function attachCheckoutSession(table: "property_service_requests" | "live_inquiries", recordId: string, sessionId: string) {
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query(`UPDATE ${table} SET stripe_session_id = ? WHERE id = ?`, [sessionId, recordId]);
    return;
  }
  getSqlite().prepare(`UPDATE ${table} SET stripe_session_id = ? WHERE id = ?`).run(sessionId, recordId);
}

export async function markCheckoutPaid(sessionId: string) {
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query("UPDATE property_service_requests SET status = 'paid' WHERE stripe_session_id = ?", [sessionId]);
    await mysql.query("UPDATE live_inquiries SET status = 'paid' WHERE stripe_session_id = ?", [sessionId]);
    return;
  }
  getSqlite().prepare("UPDATE property_service_requests SET status = 'paid' WHERE stripe_session_id = ?").run(sessionId);
  getSqlite().prepare("UPDATE live_inquiries SET status = 'paid' WHERE stripe_session_id = ?").run(sessionId);
}

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  company: string;
  serviceArea: string;
};

export type AccountRecord = {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  companyName: string;
  role: string;
  emailVerified: boolean;
};

export type VerificationRecord = {
  id: string;
  accountId: string;
  tokenHash: string;
  codeHash: string;
  expiresAt: string;
  consumedAt: string | null;
};

export type CheckoutRecord = {
  kind: string;
  id: string;
  name: string;
  email: string;
  details: string;
};

function asAccount(row: Record<string, unknown> | undefined): AccountRecord | null {
  if (!row) return null;
  return {
    id: String(row.id),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    fullName: String(row.full_name),
    companyName: String(row.company_name ?? ""),
    role: String(row.role),
    emailVerified: Number(row.email_verified) === 1,
  };
}

export async function insertContactMessage(input: Omit<ContactMessage, "id">) {
  const record: ContactMessage = { ...input, id: id() };
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query(
      "INSERT INTO contact_messages (id,name,email,topic,message,company,service_area,created_at) VALUES (?,?,?,?,?,?,?,?)",
      [record.id, record.name, record.email, record.topic, record.message, record.company, record.serviceArea, now()],
    );
    return record;
  }
  getSqlite()
    .prepare(
      "INSERT INTO contact_messages (id,name,email,topic,message,company,service_area,created_at) VALUES (?,?,?,?,?,?,?,?)",
    )
    .run(record.id, record.name, record.email, record.topic, record.message, record.company, record.serviceArea, now());
  return record;
}

export async function insertAccount(input: Omit<AccountRecord, "id" | "emailVerified">) {
  const record: AccountRecord = { ...input, id: id(), emailVerified: false };
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query(
      "INSERT INTO accounts (id,email,password_hash,full_name,company_name,role,email_verified,created_at) VALUES (?,?,?,?,?,?,?,?)",
      [record.id, record.email, record.passwordHash, record.fullName, record.companyName, record.role, 0, now()],
    );
    return record;
  }
  getSqlite()
    .prepare(
      "INSERT INTO accounts (id,email,password_hash,full_name,company_name,role,email_verified,created_at) VALUES (?,?,?,?,?,?,?,?)",
    )
    .run(record.id, record.email, record.passwordHash, record.fullName, record.companyName, record.role, 0, now());
  return record;
}

export async function findAccountByEmail(email: string) {
  const mysql = await getMysql();
  if (mysql) {
    const [rows] = await mysql.query("SELECT * FROM accounts WHERE email = ? LIMIT 1", [email]);
    return asAccount((rows as Record<string, unknown>[])[0]);
  }
  return asAccount(getSqlite().prepare("SELECT * FROM accounts WHERE email = ? LIMIT 1").get(email) as Record<string, unknown> | undefined);
}

export async function findAccountById(accountId: string) {
  const mysql = await getMysql();
  if (mysql) {
    const [rows] = await mysql.query("SELECT * FROM accounts WHERE id = ? LIMIT 1", [accountId]);
    return asAccount((rows as Record<string, unknown>[])[0]);
  }
  return asAccount(getSqlite().prepare("SELECT * FROM accounts WHERE id = ? LIMIT 1").get(accountId) as Record<string, unknown> | undefined);
}

export async function markAccountVerified(accountId: string) {
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query("UPDATE accounts SET email_verified = 1 WHERE id = ?", [accountId]);
    return;
  }
  getSqlite().prepare("UPDATE accounts SET email_verified = 1 WHERE id = ?").run(accountId);
}

export async function insertVerification(input: { accountId: string; tokenHash: string; codeHash: string; expiresAt: string }) {
  const recordId = id();
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query(
      "INSERT INTO email_verifications (id,account_id,token_hash,code_hash,expires_at,consumed_at,created_at) VALUES (?,?,?,?,?,?,?)",
      [recordId, input.accountId, input.tokenHash, input.codeHash, input.expiresAt, null, now()],
    );
    return recordId;
  }
  getSqlite()
    .prepare(
      "INSERT INTO email_verifications (id,account_id,token_hash,code_hash,expires_at,consumed_at,created_at) VALUES (?,?,?,?,?,?,?)",
    )
    .run(recordId, input.accountId, input.tokenHash, input.codeHash, input.expiresAt, null, now());
  return recordId;
}

export async function findVerificationByTokenHash(tokenHash: string) {
  const mysql = await getMysql();
  const row = mysql
    ? ((await mysql.query("SELECT * FROM email_verifications WHERE token_hash = ? LIMIT 1", [tokenHash]))[0] as Record<string, unknown>[])[0]
    : (getSqlite().prepare("SELECT * FROM email_verifications WHERE token_hash = ? LIMIT 1").get(tokenHash) as Record<string, unknown> | undefined);
  if (!row) return null;
  return {
    id: String(row.id),
    accountId: String(row.account_id),
    tokenHash: String(row.token_hash),
    codeHash: String(row.code_hash),
    expiresAt: String(row.expires_at),
    consumedAt: row.consumed_at ? String(row.consumed_at) : null,
  } satisfies VerificationRecord;
}

export async function findOpenVerificationByAccount(accountId: string) {
  const mysql = await getMysql();
  const row = mysql
    ? ((await mysql.query("SELECT * FROM email_verifications WHERE account_id = ? AND consumed_at IS NULL ORDER BY created_at DESC LIMIT 1", [accountId]))[0] as Record<string, unknown>[])[0]
    : (getSqlite().prepare("SELECT * FROM email_verifications WHERE account_id = ? AND consumed_at IS NULL ORDER BY created_at DESC LIMIT 1").get(accountId) as Record<string, unknown> | undefined);
  if (!row) return null;
  return {
    id: String(row.id),
    accountId: String(row.account_id),
    tokenHash: String(row.token_hash),
    codeHash: String(row.code_hash),
    expiresAt: String(row.expires_at),
    consumedAt: row.consumed_at ? String(row.consumed_at) : null,
  } satisfies VerificationRecord;
}

export async function consumeVerification(verificationId: string) {
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query("UPDATE email_verifications SET consumed_at = ? WHERE id = ?", [now(), verificationId]);
    return;
  }
  getSqlite().prepare("UPDATE email_verifications SET consumed_at = ? WHERE id = ?").run(now(), verificationId);
}

export async function insertSession(input: { accountId: string; tokenHash: string; expiresAt: string }) {
  const recordId = id();
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query(
      "INSERT INTO sessions (id,account_id,token_hash,expires_at,created_at) VALUES (?,?,?,?,?)",
      [recordId, input.accountId, input.tokenHash, input.expiresAt, now()],
    );
    return recordId;
  }
  getSqlite()
    .prepare("INSERT INTO sessions (id,account_id,token_hash,expires_at,created_at) VALUES (?,?,?,?,?)")
    .run(recordId, input.accountId, input.tokenHash, input.expiresAt, now());
  return recordId;
}

export async function findSessionAccount(tokenHash: string) {
  const mysql = await getMysql();
  if (mysql) {
    const [rows] = await mysql.query(
      "SELECT accounts.* FROM sessions JOIN accounts ON accounts.id = sessions.account_id WHERE sessions.token_hash = ? AND sessions.expires_at > ? LIMIT 1",
      [tokenHash, now()],
    );
    return asAccount((rows as Record<string, unknown>[])[0]);
  }
  return asAccount(
    getSqlite()
      .prepare(
        "SELECT accounts.* FROM sessions JOIN accounts ON accounts.id = sessions.account_id WHERE sessions.token_hash = ? AND sessions.expires_at > ? LIMIT 1",
      )
      .get(tokenHash, now()) as Record<string, unknown> | undefined,
  );
}

export async function deleteSession(tokenHash: string) {
  const mysql = await getMysql();
  if (mysql) {
    await mysql.query("DELETE FROM sessions WHERE token_hash = ?", [tokenHash]);
    return;
  }
  getSqlite().prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
}

export async function findCheckoutRecord(sessionId: string): Promise<CheckoutRecord | null> {
  const mysql = await getMysql();
  if (mysql) {
    const [propertyRows] = await mysql.query("SELECT * FROM property_service_requests WHERE stripe_session_id = ? LIMIT 1", [sessionId]);
    const property = (propertyRows as Record<string, unknown>[])[0];
    if (property) {
      return {
        kind: "Checkout",
        id: String(property.id),
        name: String(property.name),
        email: String(property.email),
        details: `Company: ${property.company}\nService: ${property.service_type}\nArea: ${property.service_area}\nAmount cents: ${property.amount_cents}`,
      };
    }
    const [liveRows] = await mysql.query("SELECT * FROM live_inquiries WHERE stripe_session_id = ? LIMIT 1", [sessionId]);
    const live = (liveRows as Record<string, unknown>[])[0];
    if (!live) return null;
    return {
      kind: "Checkout",
      id: String(live.id),
      name: String(live.name),
      email: String(live.email),
      details: `Kind: ${live.kind}\nOrganization: ${live.organization}\nPackage: ${live.package_id ?? ""}\nAmount cents: ${live.amount_cents}`,
    };
  }
  const property = getSqlite().prepare("SELECT * FROM property_service_requests WHERE stripe_session_id = ? LIMIT 1").get(sessionId) as Record<string, unknown> | undefined;
  if (property) {
    return {
      kind: "Checkout",
      id: String(property.id),
      name: String(property.name),
      email: String(property.email),
      details: `Company: ${property.company}\nService: ${property.service_type}\nArea: ${property.service_area}\nAmount cents: ${property.amount_cents}`,
    };
  }
  const live = getSqlite().prepare("SELECT * FROM live_inquiries WHERE stripe_session_id = ? LIMIT 1").get(sessionId) as Record<string, unknown> | undefined;
  if (!live) return null;
  return {
    kind: "Checkout",
    id: String(live.id),
    name: String(live.name),
    email: String(live.email),
    details: `Kind: ${live.kind}\nOrganization: ${live.organization}\nPackage: ${live.package_id ?? ""}\nAmount cents: ${live.amount_cents}`,
  };
}

export function storageMode() {
  return mysqlConfigured() ? "mysql" : "sqlite";
}
