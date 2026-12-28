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

export function storageMode() {
  return mysqlConfigured() ? "mysql" : "sqlite";
}
