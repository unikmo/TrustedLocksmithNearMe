import nodemailer from "nodemailer";

const emailPattern = /^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/;
const DEFAULT_FROM = "noreply@trustedlocksmithnearme.com";
const DEFAULT_SMTP_HOST = "mail.trustedlocksmithnearme.com";
const DOCUMENTED_ADMIN_NOTIFY = "mbanwie@gmail.com";

export type MailMessage = {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
};

export type AdminEvent = {
  eventType: string;
  userName: string;
  userEmail: string;
  details: string;
  actionTaken: string;
};

function env(name: string) {
  return process.env[name]?.trim() || "";
}

function firstEnv(...names: string[]) {
  for (const name of names) {
    const value = env(name);
    if (value) return value;
  }
  return "";
}

export function mailFromAddress() {
  return firstEnv("MAIL_FROM") || DEFAULT_FROM;
}

export function adminNotifyEmail() {
  return firstEnv("ADMIN_NOTIFY_EMAIL", "CONTACT_TO_EMAIL") || DOCUMENTED_ADMIN_NOTIFY;
}

export function mailTransportName() {
  if (env("MAIL_DRY_RUN") === "1" || env("MAIL_TRANSPORT").toLowerCase() === "dry-run") return "dry-run";
  const selected = env("MAIL_TRANSPORT").toLowerCase();
  if (selected === "resend" || selected === "mailgun" || selected === "smtp") return selected;
  if (env("RESEND_API_KEY") && selected === "resend") return "resend";
  return "smtp";
}

function smtpConfig() {
  return {
    host: firstEnv("SMTP_HOST", "CONTACT_SMTP_HOST") || DEFAULT_SMTP_HOST,
    port: Number(firstEnv("SMTP_PORT") || "465"),
    secure: (firstEnv("SMTP_SECURE") || "true") !== "false",
    user: firstEnv("SMTP_USER", "CONTACT_SMTP_USER"),
    pass: (firstEnv("SMTP_PASSWORD", "CONTACT_SMTP_PASSWORD") || "").replace(/\s/g, ""),
  };
}

export function mailerStatus() {
  const transport = mailTransportName();
  if (transport === "dry-run") return { transport, ready: true };
  if (transport === "resend") return { transport, ready: Boolean(env("RESEND_API_KEY")) };
  if (transport === "mailgun") return { transport, ready: Boolean(env("MAILGUN_API_KEY") && env("MAILGUN_DOMAIN")) };
  const smtp = smtpConfig();
  return { transport, ready: Boolean(smtp.host && smtp.user && smtp.pass) };
}

async function sendSmtp(message: MailMessage) {
  const smtp = smtpConfig();
  if (!smtp.user || !smtp.pass) throw new Error("SMTP credentials missing");
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: smtp.user, pass: smtp.pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  const result = await transport.sendMail({
    from: { name: "Trusted Locksmith", address: mailFromAddress() },
    to: message.to,
    replyTo: message.replyTo,
    subject: message.subject,
    text: message.text,
  });
  if (!result.accepted?.length || result.rejected?.length) throw new Error("Delivery not accepted");
}

async function sendResend(message: MailMessage) {
  const apiKey = env("RESEND_API_KEY");
  if (!apiKey) throw new Error("RESEND_API_KEY missing");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `Trusted Locksmith <${mailFromAddress()}>`,
      to: [message.to],
      reply_to: message.replyTo,
      subject: message.subject,
      text: message.text,
    }),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}`);
}

async function sendMailgun(message: MailMessage) {
  const apiKey = env("MAILGUN_API_KEY");
  const domain = env("MAILGUN_DOMAIN");
  if (!apiKey || !domain) throw new Error("Mailgun credentials missing");
  const base = env("MAILGUN_BASE_URL") || "https://api.mailgun.net";
  const body = new URLSearchParams({
    from: `Trusted Locksmith <${mailFromAddress()}>`,
    to: message.to,
    subject: message.subject,
    text: message.text,
  });
  if (message.replyTo) body.set("h:Reply-To", message.replyTo);
  const response = await fetch(`${base}/v3/${domain}/messages`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`api:${apiKey}`).toString("base64")}` },
    body,
  });
  if (!response.ok) throw new Error(`Mailgun returned ${response.status}`);
}

export async function sendMail(message: MailMessage) {
  if (!emailPattern.test(message.to)) throw new Error("Invalid recipient");
  const transport = mailTransportName();
  if (transport === "dry-run") {
    console.log("mail-dry-run", JSON.stringify({ from: mailFromAddress(), to: message.to, subject: message.subject, text: message.text }));
    return { transport, dryRun: true };
  }
  if (transport === "resend") await sendResend(message);
  else if (transport === "mailgun") await sendMailgun(message);
  else await sendSmtp(message);
  return { transport, dryRun: false };
}

export function notifyAdmin(event: AdminEvent) {
  const to = adminNotifyEmail();
  const subject = `[Trusted Locksmith] New ${event.eventType}: ${event.userName} (${event.userEmail})`;
  const text = [
    `Timestamp: ${new Date().toISOString()}`,
    `Name: ${event.userName}`,
    `Email: ${event.userEmail}`,
    "Submitted details:",
    event.details || "(none)",
    `Action taken: ${event.actionTaken}`,
  ].join("\n");
  void sendMail({ to, subject, text }).catch((error) => {
    const code = (error as { code?: unknown; message?: unknown })?.code;
    const message = error instanceof Error ? error.message : "unknown";
    console.error("admin-notify-failed", typeof code === "string" ? code : message);
  });
}

export async function sendVerificationEmail(input: { to: string; name: string; verifyUrl: string; code: string }) {
  await sendMail({
    to: input.to,
    subject: "Verify your Trusted Locksmith email",
    text: `Hello ${input.name},\n\nConfirm this email to activate your account.\n\nOpen this link: ${input.verifyUrl}\nOr enter this 6-digit code: ${input.code}\n\nThe link and code expire in 24 hours.\n`,
  });
}
