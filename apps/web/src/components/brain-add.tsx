"use client";

import { authHeaders } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

const inputClass =
  "w-full rounded-xl border border-line bg-ink-950/60 px-4 text-sm text-paper placeholder:text-faint focus:border-live/60 focus:outline-none";

/** Teach the company a new rule. It enters the Brain and the audit log. */
export function BrainAdd() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [visibility, setVisibility] = useState("shared");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`${API_URL}/brain`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ title, body, visibility }),
      });
      if (!response.ok) throw new Error("brain add failed");
      setTitle("");
      setBody("");
      setMessage("Rule added to the Brain.");
      router.refresh();
    } catch {
      setMessage("Could not add rule. Check the text and that the API is running.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-3 border-t border-line pt-6">
      <p className="text-xs font-semibold tracking-[0.3em] text-muted uppercase">
        Teach the Brain
      </p>
      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Rule title"
        required
        className={inputClass}
        aria-label="Rule title"
      />
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="Rule: what must agents always or never do?"
        required
        rows={2}
        className={inputClass}
        aria-label="Rule body"
      />
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={visibility}
          onChange={(event) => setVisibility(event.target.value)}
          className="h-10 rounded-full border border-line bg-ink-800 pl-4 text-sm text-paper outline-none focus:border-live/60"
          aria-label="Visibility"
        >
          <option value="shared">Shared</option>
          <option value="department">Department</option>
          <option value="private">Private to Shashi</option>
        </select>
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-live px-5 py-2 text-sm font-semibold text-ink-950 transition hover:brightness-110 disabled:opacity-50"
        >
          {busy ? "Saving…" : "Add rule"}
        </button>
        {message ? <span className="text-sm text-muted">{message}</span> : null}
      </div>
    </form>
  );
}
