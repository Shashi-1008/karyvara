"use client";

import { authHeaders } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export function TaskActions({ taskId, status }: { taskId: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [blocking, setBlocking] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [reason, setReason] = useState("");

  async function act(path: string, body?: object) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}/${path}`, {
        method: "POST",
        headers: body ? { "Content-Type": "application/json", ...authHeaders() } : authHeaders(),
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!response.ok) throw new Error("task action failed");
      setBlocking(false);
      setReason("");
      setRejecting(false);
      setFeedback("");
      router.refresh();
    } catch {
      setError("Could not update task. Is the API running on port 8000?");
    } finally {
      setBusy(false);
    }
  }

  if (status === "blocked") {
    return (
      <span className="ml-auto flex shrink-0 items-center gap-3">
        {error ? <span className="text-xs text-risk">{error}</span> : null}
        <button type="button" disabled={busy} onClick={() => act("unblock")} className="rounded-full border border-decision/60 px-3 py-1 text-xs font-medium text-decision transition hover:bg-decision/10 disabled:cursor-not-allowed disabled:opacity-40">
          {busy ? "Working..." : "Unblock"}
        </button>
      </span>
    );
  }

  if (status === "in_review") {
    return (
      <span className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">
        {error ? <span className="text-xs text-risk">{error}</span> : null}
        {rejecting ? (
          <>
            <input value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="Fix this..." aria-label="Rework feedback" className="h-8 w-56 rounded-full border border-line bg-ink-950/60 px-3 text-xs text-paper placeholder:text-faint focus:border-risk/60 focus:outline-none" />
            <button type="button" disabled={busy || feedback.trim().length < 5} onClick={() => act("reject", { feedback: feedback.trim() })} className="rounded-full bg-risk px-3 py-1 text-xs font-semibold text-ink-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
              {busy ? "Sending..." : "Send back"}
            </button>
            <button type="button" disabled={busy} onClick={() => setRejecting(false)} className="rounded-full border border-line px-3 py-1 text-xs text-muted transition hover:text-paper disabled:cursor-not-allowed disabled:opacity-40">
              Cancel
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={busy} onClick={() => setRejecting(true)} className="rounded-full border border-risk/50 px-3 py-1 text-xs font-medium text-risk transition hover:bg-risk/10 disabled:cursor-not-allowed disabled:opacity-40">
              Send back
            </button>
            <button type="button" disabled={busy} onClick={() => act("complete")} className="rounded-full bg-live px-3 py-1 text-xs font-semibold text-ink-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
              {busy ? "Approving..." : "Approve deliverable"}
            </button>
          </>
        )}
      </span>
    );
  }

  if (status !== "in_progress") return null;

  return (
    <span className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">
      {error ? <span className="text-xs text-risk">{error}</span> : null}
      {blocking ? (
        <>
          <input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Blocked because..." aria-label="Blocked reason" className="h-8 w-52 rounded-full border border-line bg-ink-950/60 px-3 text-xs text-paper placeholder:text-faint focus:border-decision/60 focus:outline-none" />
          <button type="button" disabled={busy || reason.trim().length < 5} onClick={() => act("block", { reason: reason.trim() })} className="rounded-full bg-decision px-3 py-1 text-xs font-semibold text-ink-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
            {busy ? "Blocking..." : "Confirm block"}
          </button>
          <button type="button" disabled={busy} onClick={() => setBlocking(false)} className="rounded-full border border-line px-3 py-1 text-xs text-muted transition hover:text-paper disabled:cursor-not-allowed disabled:opacity-40">
            Cancel
          </button>
        </>
      ) : (
        <>
          <button type="button" disabled={busy} onClick={() => act("execute")} className="rounded-full bg-live px-3 py-1 text-xs font-semibold text-ink-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
            {busy ? "Agent working..." : "Run agent"}
          </button>
          <button type="button" disabled={busy} onClick={() => setBlocking(true)} className="rounded-full border border-decision/50 px-3 py-1 text-xs font-medium text-decision transition hover:bg-decision/10 disabled:cursor-not-allowed disabled:opacity-40">
            Block
          </button>
          <button type="button" disabled={busy} onClick={() => act("complete")} className="rounded-full border border-live/50 px-3 py-1 text-xs font-medium text-live transition hover:bg-live/10 disabled:cursor-not-allowed disabled:opacity-40">
            {busy ? "Working..." : "Mark done"}
          </button>
        </>
      )}
    </span>
  );
}
