import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const mailerUrl = pathToFileURL(join(root, "src/lib/mailer.ts")).href;
const runner = `
const mailer = await import(${JSON.stringify(mailerUrl)});
const status = mailer.mailerStatus();
if (status.transport !== "dry-run" || !status.ready) throw new Error("dry-run transport not ready");
const sent = await mailer.sendMail({
  to: "user@example.test",
  subject: "Verify your Trusted Locksmith email",
  text: "Dry-run verification",
});
if (!sent.dryRun) throw new Error("expected dry-run send");
mailer.notifyAdmin({
  eventType: "Contact",
  userName: "Test User",
  userEmail: "user@example.test",
  details: "Topic: General",
  actionTaken: "Contact message stored.",
});
await new Promise((resolve) => setTimeout(resolve, 50));
console.log("mailer-dry-run-ok", status.transport);
`;

const result = spawnSync(
  process.execPath,
  ["--experimental-strip-types", "--no-warnings", "--input-type=module", "-e", runner],
  {
    encoding: "utf8",
    env: {
      ...process.env,
      MAIL_DRY_RUN: "1",
      MAIL_FROM: "noreply@trustedlocksmithnearme.com",
      ADMIN_NOTIFY_EMAIL: "ops@example.test",
    },
    cwd: root,
  },
);
assert.equal(result.status, 0, result.stderr || result.stdout);
assert.match(result.stdout, /mail-dry-run/);
assert.match(result.stdout, /mailer-dry-run-ok/);
assert.match(result.stdout, /\[Trusted Locksmith\] New Contact: Test User \(user@example.test\)/);
console.log("Mailer dry-run PASS");
