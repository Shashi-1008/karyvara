"use client";

import { authHeaders } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

const inputClass =
  "w-full rounded-xl border border-line bg-ink-950/60 px-4 text-sm text-paper placeholder:text-faint focus:border-live/60 focus:outline-none";

/** Hire a new specialist into the company. */
export function AgentAdd() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [department, setDepartment] = useState("");
  const [kind, setKind] = useState("ai");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`${API_URL}/agents`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ name, role, department, kind }),
      });
      if (!response.ok) throw new Error("agent add failed");
      setName("");
      setRole("");
      setDepartment("");
      setMessage("Agent joined the company.");
      router.refresh();
    } catch {
      setMessage("Could not add agent. Name may already exist, or API is offline.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-3 border-t border-line pt-6">
      <p className="text-xs font-semibold tracking-[0.3em] text-muted uppercase">
        Hire an agent
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name"
          required
          className={inputClass}
          aria-label="Agent name"
        />
        <input
          value={role}
          onChange={(event) => setRole(event.target.value)}
          placeholder="Role"
          required
          className={inputClass}
          aria-label="Agent role"
        />
        <input
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
          placeholder="Department"
          required
          className={inputClass}
          aria-label="Agent department"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={kind}
          onChange={(event) => setKind(event.target.value)}
          className="h-10 rounded-full border border-line bg-ink-800 pl-4 text-sm text-paper outline-none focus:border-live/60"
          aria-label="Agent kind"
        >
          <option value="ai">AI agent</option>
          <option value="human">Human</option>
        </select>
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-live px-5 py-2 text-sm font-semibold text-ink-950 transition hover:brightness-110 disabled:opacity-50"
        >
          {busy ? "Hiring…" : "Add agent"}
        </button>
        {message ? <span className="text-sm text-muted">{message}</span> : null}
      </div>
    </form>
  );
}
