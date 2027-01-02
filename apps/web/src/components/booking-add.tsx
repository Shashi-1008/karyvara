"use client";

import { authHeaders } from "@/lib/auth-client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const inputClass = "w-full rounded-xl border border-line bg-ink-950/60 px-4 text-sm text-paper placeholder:text-faint focus:border-live/60 focus:outline-none";

export function BookingAdd() {
  const router = useRouter();
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [industry, setIndustry] = useState("healthcare");
  const [startsAt, setStartsAt] = useState("");
  const [duration, setDuration] = useState("30");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          customer_name: customer.trim(),
          customer_phone: phone.trim() || null,
          service: service.trim(),
          industry,
          starts_at: new Date(startsAt).toISOString(),
          duration_minutes: Number(duration),
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.detail ?? "Booking failed");
      setCustomer(""); setPhone(""); setService(""); setStartsAt("");
      setMessage("Booked. Reminder will be queued before the appointment.");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Booking failed. Is the API running?");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 border-t border-line pt-6">
      <p className="text-xs font-semibold tracking-[0.3em] text-live uppercase">New booking</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <input className={inputClass} value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Customer name" required />
        <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (optional)" />
        <input className={inputClass} value={service} onChange={(e) => setService(e.target.value)} placeholder={industry === "automotive" ? "Service e.g. Full service + MOT" : "Service e.g. Dental checkup"} required />
        <select className={inputClass} value={industry} onChange={(e) => setIndustry(e.target.value)} aria-label="Industry">
          <option value="healthcare">Healthcare clinic</option>
          <option value="automotive">Automotive garage</option>
          <option value="general">General</option>
        </select>
        <input className={inputClass} value={startsAt} onChange={(e) => setStartsAt(e.target.value)} type="datetime-local" required aria-label="Starts at" />
        <select className={inputClass} value={duration} onChange={(e) => setDuration(e.target.value)} aria-label="Duration">
          <option value="15">15 minutes</option>
          <option value="30">30 minutes</option>
          <option value="45">45 minutes</option>
          <option value="60">60 minutes</option>
          <option value="90">90 minutes</option>
          <option value="120">2 hours</option>
        </select>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className="rounded-full bg-live px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:brightness-110 disabled:opacity-50">
          {busy ? "Booking..." : "Book appointment"}
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </div>
    </form>
  );
}
