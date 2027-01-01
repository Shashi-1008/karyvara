"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export function TaskActions({ taskId }: { taskId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function complete() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}/complete`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("complete failed");
      router.refresh();
    } catch {
      setError("Could not complete task. Is the API running on port 8000?");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="ml-auto flex shrink-0 items-center gap-3">
      {error ? <span className="text-xs text-risk">{error}</span> : null}
      <button
        type="button"
        disabled={busy}
        onClick={complete}
        className="rounded-full border border-live/50 px-3 py-1 text-xs font-medium text-live transition hover:bg-live/10 disabled:opacity-50"
      >
        {busy ? "Working…" : "Mark done"}
      </button>
    </span>
  );
}
