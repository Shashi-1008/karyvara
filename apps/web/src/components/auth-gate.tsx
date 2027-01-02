"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { clearToken, getToken, saveToken } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const inputClass =
  "w-full rounded-xl border border-line bg-ink-950/60 px-4 text-sm text-paper placeholder:text-faint focus:border-live/60 focus:outline-none";

export function AuthGate() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("Shashi");
  const [email, setEmail] = useState("shashi@tag.local");
  const [password, setPassword] = useState("");
  const [workspace, setWorkspace] = useState("TAG");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? { email, password }
            : { name, email, password, workspace_name: workspace },
        ),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.detail ?? "Could not sign in. Is the API running?");
      }
      saveToken(data.token);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-md rounded-3xl border border-line bg-ink-900/70 p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-live">Head access</p>
      <h2 className="mt-2 text-2xl font-semibold text-paper">
        {mode === "login" ? "Welcome back, Head" : "Claim your company"}
      </h2>
      <p className="mt-2 text-sm text-muted">
        {mode === "login"
          ? "Login to your workspace. Every decision stays yours."
          : "First time? Register with shashi@tag.local to set your Head password, or create a new workspace."}
      </p>
      <div className="mt-5 flex flex-col gap-3">
        {mode === "register" ? (
          <>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" className={inputClass} />
            <input value={workspace} onChange={(e) => setWorkspace(e.target.value)} placeholder="Workspace name" aria-label="Workspace name" className={inputClass} />
          </>
        ) : null}
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" aria-label="Email" type="email" className={inputClass} />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (10+ characters)" aria-label="Password" type="password" className={inputClass} onKeyDown={(e) => { if (e.key === "Enter") void submit(); }} />
        {error ? <p className="text-sm text-risk">{error}</p> : null}
        <button type="button" disabled={busy || password.length < 1} onClick={submit} className="rounded-full bg-live px-5 py-3 text-sm font-semibold text-ink-950 transition hover:brightness-110 disabled:opacity-50">
          {busy ? "Working..." : mode === "login" ? "Login" : "Register"}
        </button>
        <button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")} className="text-sm text-muted transition hover:text-paper">
          {mode === "login" ? "First time? Register / set password" : "Already registered? Login"}
        </button>
      </div>
    </section>
  );
}

export function LogoutButton() {
  const router = useRouter();
  if (!getToken()) return null;
  return (
    <button
      type="button"
      onClick={() => {
        clearToken();
        router.refresh();
      }}
      className="rounded-full border border-line px-4 py-2 text-xs text-muted transition hover:text-paper"
    >
      Logout
    </button>
  );
}
