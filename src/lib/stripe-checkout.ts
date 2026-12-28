import "server-only";
import { SITE_URL } from "@/lib/site";

export const MEMBERSHIP_CHECKOUT_OPEN = false;

export const PROPERTY_SERVICES = {
  turnover_rekey: { name: "Scheduled turnover rekey", unitAmountCents: 7500, extraCylinderCents: 2900 },
  lock_change: { name: "Scheduled lock change labor", unitAmountCents: 8900, extraCylinderCents: 0 },
  smart_lock_install: { name: "Scheduled smart-lock installation labor", unitAmountCents: 12900, extraCylinderCents: 0 },
} as const;

export const LIVE_SPONSOR_PACKAGES = {
  community: { name: "Keys Happen Live community sponsor", amountCents: 25000 },
  partner: { name: "Keys Happen Live event partner", amountCents: 75000 },
  presenting: { name: "Keys Happen Live presenting sponsor", amountCents: 150000 },
} as const;

export type PropertyServiceId = keyof typeof PROPERTY_SERVICES;
export type LiveSponsorPackageId = keyof typeof LIVE_SPONSOR_PACKAGES;

export function hasStripeCheckoutConfig() {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export function propertyAmountCents(serviceType: PropertyServiceId, cylinders: number) {
  const service = PROPERTY_SERVICES[serviceType];
  const extra = Math.max(0, cylinders - 1) * service.extraCylinderCents;
  return service.unitAmountCents + extra;
}

async function stripeForm(path: string, body: URLSearchParams) {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) throw new Error("Stripe Checkout is not configured.");
  const response = await fetch(`https://api.stripe.com${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
    cache: "no-store",
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error?.message ?? `Stripe request failed with ${response.status}.`);
  }
  return payload as { id: string; url?: string };
}

export async function createUsdCheckoutSession(input: {
  amountCents: number;
  productName: string;
  customerEmail: string;
  clientReferenceId: string;
  metadata: Record<string, string>;
}) {
  if (MEMBERSHIP_CHECKOUT_OPEN) {
    throw new Error("Consumer membership checkout must remain closed.");
  }
  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("currency", "usd");
  body.set("success_url", `${SITE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`);
  body.set("cancel_url", `${SITE_URL}/checkout/cancel`);
  body.set("customer_email", input.customerEmail);
  body.set("client_reference_id", input.clientReferenceId);
  body.set("payment_method_types[0]", "card");
  body.set("payment_method_types[1]", "us_bank_account");
  body.set("line_items[0][quantity]", "1");
  body.set("line_items[0][price_data][currency]", "usd");
  body.set("line_items[0][price_data][unit_amount]", String(input.amountCents));
  body.set("line_items[0][price_data][product_data][name]", input.productName);
  for (const [key, value] of Object.entries(input.metadata)) {
    body.set(`metadata[${key}]`, value);
  }
  return stripeForm("/v1/checkout/sessions", body);
}
