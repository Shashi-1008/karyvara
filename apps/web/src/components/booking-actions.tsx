"use client";

import { authHeaders } from "@/lib/auth-client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export function BookingActions({ bookingId, status }: { bookingId: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function act(action: "complete" | "cancel") {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}/${action}`, { method: "POST", headers: authHeaders() });
      if (!response.ok) throw new Error("failed");
      router.refresh();
    } catch {
      setError("Could not update booking.");
    } finally {
      setBusy(false);
    }
  }

  if (status !== "booked") return null;
  return (
    <span className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={busy} onClick={() => act("complete")} className="rounded-full bg-live px-4 py-1.5 text-xs font-semibold text-ink-950 transition hover:brightness-110 disabled:opacity-50">Complete</button>
      <button type="button" disabled={busy} onClick={() => act("cancel")} className="rounded-full border border-line px-4 py-1.5 text-xs font-semibold text-muted transition hover:text-paper disabled:opacity-50">Cancel</button>
      {error ? <span className="text-xs text-risk">{error}</span> : null}
    </span>
  );
}
