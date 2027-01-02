"use client";

import { authHeaders } from "@/lib/auth-client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const inputClass = "w-full rounded-xl border border-line bg-ink-950/60 px-4 text-sm text-paper placeholder:text-faint focus:border-live/60 focus:outline-none";

export function LeadAdd() {
  const router = useRouter();
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [role, setRole] = useState("");
  const [source, setSource] = useState("manual");
  const [industry, setIndustry] = useState("general");
  const [score, setScore] = useState("");
  const [notes, setNotes] = useState("");
  const [nextAction, setNextAction] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || company.trim().length < 2) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(`${API_URL}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          company_name: company.trim(),
          contact_name: contact.trim() || null,
          contact_role: role.trim() || null,
          source,
          industry,
          score: score === "" ? null : Number(score),
          notes: notes.trim(),
          next_action: nextAction.trim() || null,
        }),
      });
      if (!response.ok) throw new Error("lead failed");
      setCompany(""); setContact(""); setRole(""); setScore(""); setNotes(""); setNextAction("");
      setMessage("Lead added. Qualify it when it is real.");
      router.refresh();
    } catch {
      setMessage("Could not add lead. Check the score is 0-100 and the API is running.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 border-t border-line pt-6">
      <p className="text-xs font-semibold tracking-[0.3em] text-live uppercase">Add a lead</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <input className={inputClass} value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company name" required />
        <input className={inputClass} value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Contact name (optional)" />
        <input className={inputClass} value={role} onChange={(e) => setRole(e.target.value)} placeholder="Contact role (optional)" />
        <select className={inputClass} value={source} onChange={(e) => setSource(e.target.value)} aria-label="Lead source">
          <option value="manual">Manual</option>
          <option value="referral">Referral</option>
          <option value="inbound">Inbound</option>
          <option value="sales_agent">Sales agent</option>
        </select>
        <select className={inputClass} value={industry} onChange={(e) => setIndustry(e.target.value)} aria-label="Industry">
          <option value="general">General</option>
          <option value="healthcare">Healthcare</option>
          <option value="automotive">Automotive</option>
          <option value="finance">Finance</option>
          <option value="real_estate">Real estate</option>
          <option value="education">Education</option>
          <option value="retail">Retail</option>
          <option value="hospitality">Hospitality</option>
          <option value="legal">Legal</option>
          <option value="other">Other</option>
        </select>
        <input className={inputClass} value={score} onChange={(e) => setScore(e.target.value)} placeholder="Score 0-100 (optional)" type="number" min="0" max="100" />
        <input className={inputClass} value={nextAction} onChange={(e) => setNextAction(e.target.value)} placeholder="Next action (optional)" />
      </div>
      <textarea className={`${inputClass} mt-3 py-3`} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Why this lead? Buying signal, need, budget hint..." rows={2} />
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className="rounded-full bg-live px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:brightness-110 disabled:opacity-50">
          {busy ? "Adding..." : "Add lead"}
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </div>
    </form>
  );
}
