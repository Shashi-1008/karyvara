"use client";

import { authHeaders } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export function DecisionActions({ approvalId }: { approvalId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function decide(decision: "approved" | "rejected") {
    setBusy(decision);
    setError(null);
    try {
      const response = await fetch(
        `${API_URL}/approvals/${approvalId}/decision`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ decision }),
        },
      );
      if (!response.ok) throw new Error(`API returned ${response.status}`);
      router.refresh();
    } catch {
      setError("Could not save decision. Is the API running on port 8000?");
      setBusy(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => decide("approved")}
          className="rounded-full bg-live px-5 py-2 text-sm font-semibold text-ink-950 transition hover:opacity-90 disabled:opacity-50"
        >
          {busy === "approved" ? "Approving…" : "Approve"}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => decide("rejected")}
          className="rounded-full border border-line px-5 py-2 text-sm font-medium text-paper transition hover:border-risk hover:text-risk disabled:opacity-50"
        >
          {busy === "rejected" ? "Rejecting…" : "Reject"}
        </button>
      </div>
      {error ? <p className="mt-3 text-sm text-risk">{error}</p> : null}
    </div>
  );
}
