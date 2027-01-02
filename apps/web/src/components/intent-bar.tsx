"use client";

import { authHeaders } from "@/lib/auth-client";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

/** Intent over menus. The Head asks in plain words; Nishu answers from live data. */
export function IntentBar() {
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    try {
      const response = await fetch(`${API_URL}/intent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) throw new Error("intent failed");
      const data = (await response.json()) as { answer: string };
      setAnswer(data.answer);
    } catch {
      setAnswer("I could not reach the company brain. Is the API running on port 8000?");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <form
        onSubmit={submit}
        className="flex items-center gap-3 rounded-full border border-line bg-ink-900/80 py-2 pr-2 pl-6 shadow-panel backdrop-blur-xl transition focus-within:border-live/50 focus-within:shadow-[0_0_0_4px_rgb(45_212_191/0.08)]"
        aria-label="Give Karyvara an intent"
      >
        <span className="size-2 shrink-0 rounded-full bg-live shadow-[0_0_12px_rgb(45_212_191/0.7)]" />
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Tell Karyvara what you want…  (try: Who is blocked?)"
          className="intent-input w-full bg-transparent text-base text-paper outline-none placeholder:text-faint focus:outline-none focus-visible:outline-none"
          aria-label="Intent"
        />
        <kbd className="hidden shrink-0 rounded-md border border-line bg-ink-800 px-2 py-1 font-mono text-xs text-muted sm:block">
          ⌘K
        </kbd>
        <button
          type="submit"
          disabled={busy}
          className="shrink-0 rounded-full bg-live px-5 py-2 text-sm font-semibold text-ink-950 transition hover:brightness-110 disabled:opacity-50"
        >
          {busy ? "…" : "Send"}
        </button>
      </form>
      {answer ? (
        <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-6 text-muted">
          <span className="font-medium text-live">Nishu · </span>
          {answer}
        </p>
      ) : null}
    </div>
  );
}
