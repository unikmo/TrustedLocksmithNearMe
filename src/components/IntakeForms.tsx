"use client";

import { FormEvent, useState } from "react";

async function postJson(url: string, form: HTMLFormElement) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "The request could not be saved.");
  return result as { checkoutUrl?: string };
}

function Status({ message, error }: { message: string; error: string }) {
  if (error) return <p role="alert" className="text-sm font-bold text-ember">{error}</p>;
  if (message) return <p role="status" className="text-sm font-semibold text-verdigris">{message}</p>;
  return null;
}

export function PropertyBookingForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setBusy(true);
    setError("");
    try {
      const result = await postJson("/api/property-requests", form);
      if (result.checkoutUrl) window.location.href = result.checkoutUrl;
    } catch (e) {
      setError(e instanceof Error ? e.message : "The booking could not be started.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-6 grid gap-4" onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Name<input name="name" required maxLength={100} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
        <label className="block text-sm font-semibold">Email<input name="email" type="email" required maxLength={254} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      </div>
      <label className="block text-sm font-semibold">Company / property business<input name="company" required maxLength={160} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      <label className="block text-sm font-semibold">City / service area<input name="service_area" required maxLength={160} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Service
          <select name="service_type" className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" defaultValue="turnover_rekey">
            <option value="turnover_rekey">Turnover rekey — $75 + $29 extra cylinders</option>
            <option value="lock_change">Lock change labor — $89</option>
            <option value="smart_lock_install">Smart-lock install labor — $129</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">Preferred date<input name="scheduled_for" type="date" required className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Units<input name="units" type="number" min={1} defaultValue={1} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
        <label className="block text-sm font-semibold">Standard cylinders<input name="cylinders" type="number" min={1} defaultValue={1} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      </div>
      <label className="block text-sm font-semibold">Scope notes<textarea name="notes" rows={4} maxLength={4000} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <p className="text-xs opacity-70">Checkout is in USD by card or US bank account (ACH). Independent participating providers perform field locksmith work. Do not include door codes or key locations.</p>
      <Status message="" error={error} />
      <button type="submit" disabled={busy} className="kh-primary inline-flex min-h-11 items-center justify-center rounded-full px-6 py-3 font-bold disabled:opacity-60">{busy ? "Starting checkout…" : "Schedule and pay in USD →"}</button>
    </form>
  );
}

export function LiveInquiryForm() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [kind, setKind] = useState<"rsvp" | "sponsor">("rsvp");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await postJson("/api/keys-happen-live", form);
      if (result.checkoutUrl) window.location.href = result.checkoutUrl;
      else {
        form.reset();
        setMessage("RSVP received. This is not a confirmed ticket until the event is announced.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "The inquiry could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-6 grid gap-4" onSubmit={submit}>
      <input type="hidden" name="kind" value={kind} />
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => setKind("rsvp")} className={`rounded-full px-4 py-2 text-sm font-bold ${kind === "rsvp" ? "kh-primary" : "border border-slate-400"}`}>RSVP interest</button>
        <button type="button" onClick={() => setKind("sponsor")} className={`rounded-full px-4 py-2 text-sm font-bold ${kind === "sponsor" ? "kh-primary" : "border border-slate-400"}`}>Sponsor checkout</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Name<input name="name" required maxLength={100} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
        <label className="block text-sm font-semibold">Email<input name="email" type="email" required maxLength={254} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      </div>
      <label className="block text-sm font-semibold">Organization<input name="organization" maxLength={160} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      {kind === "sponsor" && (
        <label className="block text-sm font-semibold">Sponsorship package
          <select name="package_id" className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" defaultValue="community">
            <option value="community">Community sponsor — $250</option>
            <option value="partner">Event partner — $750</option>
            <option value="presenting">Presenting sponsor — $1,500</option>
          </select>
        </label>
      )}
      <label className="block text-sm font-semibold">Notes<textarea name="notes" rows={4} maxLength={4000} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <p className="text-xs opacity-70">Sponsorship checkout is in USD by card or US bank account (ACH). RSVP does not reserve a seat until the event is confirmed.</p>
      <Status message={message} error={error} />
      <button type="submit" disabled={busy} className="kh-primary inline-flex min-h-11 items-center justify-center rounded-full px-6 py-3 font-bold disabled:opacity-60">{busy ? "Saving…" : kind === "sponsor" ? "Continue to USD checkout →" : "Send RSVP →"}</button>
    </form>
  );
}

export function PartnerApplicationForm() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await postJson("/api/partner-applications", form);
      form.reset();
      setMessage("Application received. Activation still requires verification.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "The application could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-6 grid gap-4" onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Name<input name="name" required maxLength={100} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
        <label className="block text-sm font-semibold">Email<input name="email" type="email" required maxLength={254} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      </div>
      <label className="block text-sm font-semibold">Business name<input name="business_name" required maxLength={160} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      <label className="block text-sm font-semibold">Service area<input name="service_area" required maxLength={160} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      <label className="block text-sm font-semibold">License / insurance notes<input name="license_info" maxLength={500} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      <label className="block text-sm font-semibold">Notes<textarea name="notes" rows={4} maxLength={4000} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <Status message={message} error={error} />
      <button type="submit" disabled={busy} className="kh-primary inline-flex min-h-11 items-center justify-center rounded-full px-6 py-3 font-bold disabled:opacity-60">{busy ? "Sending…" : "Submit partner application →"}</button>
    </form>
  );
}
