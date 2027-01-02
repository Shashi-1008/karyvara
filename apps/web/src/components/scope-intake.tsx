"use client";

import { authHeaders } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GlassPanel } from "./glass-panel";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

const inputClass =
  "w-full rounded-xl border border-line bg-ink-950/60 px-4 text-sm text-paper placeholder:text-faint focus:border-live/60 focus:outline-none";

/** Hand Nishu a scope document. She plans; nothing starts without approval. */
export function ScopeIntake() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [scopeText, setScopeText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/projects/intake`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          name: name.trim(),
          client_name: clientName.trim() || null,
          scope_text: scopeText.trim(),
          budget_limit_usd: 500,
        }),
      });
      if (!response.ok) {
        const detail = await response.text();
        throw new Error(detail || `API returned ${response.status}`);
      }
      const data = (await response.json()) as { tasks: unknown[] };
      setMessage(
        `Nishu planned ${data.tasks.length} tasks. The plan is waiting in your decision queue below.`,
      );
      setName("");
      setClientName("");
      setScopeText("");
      router.refresh();
    } catch {
      setError(
        "Intake failed. Check the scope is at least a few sentences and the API is running on port 8000.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <GlassPanel className="p-6">
      <p className="text-xs font-semibold tracking-[0.3em] text-live uppercase">
        New project
      </p>
      <h2 className="mt-3 text-xl font-semibold text-paper">
        Hand Nishu the scope
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Paste the scope document. Nishu breaks it into a phased plan, assigns
        agents, and queues it for your approval. Nothing external starts
        without you.
      </p>
      <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Project name"
            aria-label="Project name"
            className={inputClass}
          />
          <input
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client (optional)"
            aria-label="Client name"
            className={inputClass}
          />
        </div>
        <textarea
          required
          rows={5}
          value={scopeText}
          onChange={(e) => setScopeText(e.target.value)}
          placeholder="Scope: goals, users, features, constraints…"
          aria-label="Scope document"
          className={inputClass}
        />
        <div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-live px-5 py-2 text-sm font-semibold text-ink-950 transition hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Nishu is planning…" : "Create plan"}
          </button>
        </div>
        {message ? <p className="text-sm text-verified">{message}</p> : null}
        {error ? <p className="text-sm text-risk">{error}</p> : null}
      </form>
    </GlassPanel>
  );
}
