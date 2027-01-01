/** Intent over menus. The Head says what they want, in plain words. */
export function IntentBar() {
  return (
    <form
      className="flex items-center gap-3 rounded-full border border-line bg-ink-900/80 py-2 pr-2 pl-6 shadow-panel backdrop-blur-xl"
      aria-label="Give Karyvara an intent"
    >
      <span className="size-2 shrink-0 rounded-full bg-live shadow-[0_0_12px_rgb(45_212_191/0.7)]" />
      <input
        type="text"
        placeholder="Tell Karyvara what you want…  (try: Who is blocked?)"
        className="w-full bg-transparent text-base text-paper outline-none placeholder:text-faint"
        aria-label="Intent"
      />
      <kbd className="hidden shrink-0 rounded-md border border-line bg-ink-800 px-2 py-1 font-mono text-xs text-muted sm:block">
        ⌘K
      </kbd>
      <button
        type="submit"
        className="shrink-0 rounded-full bg-live px-5 py-2 text-sm font-semibold text-ink-950 transition hover:brightness-110"
      >
        Send
      </button>
    </form>
  );
}
