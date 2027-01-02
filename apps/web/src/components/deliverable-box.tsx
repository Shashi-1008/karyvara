"use client";

import { useRef, useState } from "react";

export function DeliverableBox({ text }: { text: string }) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "a") {
      event.preventDefault();
      const selection = window.getSelection();
      if (selection && ref.current) {
        const range = document.createRange();
        range.selectNodeContents(ref.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  }

  return (
    <div className="relative">
      <button type="button" onClick={copy} className="absolute top-2 right-2 z-10 rounded-full border border-line bg-ink-800 px-3 py-1 text-xs font-medium text-muted transition hover:text-paper">
        {copied ? "Copied" : "Copy"}
      </button>
      <pre ref={ref} tabIndex={0} onKeyDown={onKeyDown} className="deliverable-text mt-2 max-h-96 overflow-auto rounded-xl border border-line bg-ink-950/60 p-4 pr-20 text-xs leading-6 whitespace-pre-wrap text-muted select-text">{text}</pre>
    </div>
  );
}
