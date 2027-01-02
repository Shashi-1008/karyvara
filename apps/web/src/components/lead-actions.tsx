"use client";

import { authHeaders } from "@/lib/auth-client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export function LeadActions({ leadId, status }: { leadId: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function act(action: "qualify" | "convert" | "outreach-draft") {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/leads/${leadId}/${action}`, { method: "POST", headers: authHeaders() });
      if (!response.ok) throw new Error("action failed");
      if (action === "outreach-draft") setNote("Draft queued in Decisions for your approval.");
      router.refresh();
    } catch {
      setError("Could not update lead. Is the API running on port 8000?");
    } finally {
      setBusy(false);
    }
  }

  if (status === "converted") return null;
  return (
    <span className="flex flex-wrap items-center gap-2">
      {status === "new" ? (
        <button type="button" disabled={busy} onClick={() => act("qualify")} className="rounded-full border border-live/50 px-4 py-1.5 text-xs font-semibold text-live transition hover:bg-live/10 disabled:opacity-50">
          {busy ? "Working..." : "Qualify"}
        </button>
      ) : null}
      {status === "qualified" ? (
        <button type="button" disabled={busy} onClick={() => act("convert")} className="rounded-full bg-live px-4 py-1.5 text-xs font-semibold text-ink-950 transition hover:brightness-110 disabled:opacity-50">
          {busy ? "Converting..." : "Convert to project"}
        </button>
      ) : null}
      <button type="button" disabled={busy} onClick={() => act("outreach-draft")} className="rounded-full border border-line px-4 py-1.5 text-xs font-semibold text-paper transition hover:border-live/60 disabled:opacity-50">
        Draft outreach
      </button>
      {note ? <span className="text-xs text-live">{note}</span> : null}
      {error ? <span className="text-xs text-risk">{error}</span> : null}
    </span>
  );
}
