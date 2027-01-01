export type AgentState = "live" | "decision" | "verified" | "risk" | "idle";

const auraByState: Record<AgentState, string> = {
  live: "bg-live shadow-[0_0_18px_rgb(45_212_191/0.55)]",
  decision: "bg-decision shadow-[0_0_18px_rgb(245_181_68/0.55)]",
  verified: "bg-verified shadow-[0_0_18px_rgb(74_222_128/0.45)]",
  risk: "bg-risk shadow-[0_0_18px_rgb(251_113_133/0.55)]",
  idle: "bg-faint",
};

type PresenceOrbProps = {
  initials: string;
  state: AgentState;
  label: string;
};

/** An agent as presence, not a chatbot avatar. Aura = state. */
export function PresenceOrb({ initials, state, label }: PresenceOrbProps) {
  return (
    <span className="relative inline-flex" role="img" aria-label={label}>
      <span className="flex size-11 items-center justify-center rounded-full border border-line bg-ink-800 text-sm font-semibold tracking-wide text-paper">
        {initials}
      </span>
      <span
        className={
          "absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-ink-950 " +
          auraByState[state]
        }
      />
    </span>
  );
}
