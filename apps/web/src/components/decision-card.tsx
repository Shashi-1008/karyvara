import { GlassPanel } from "./glass-panel";

type DecisionCardProps = {
  title: string;
  why: string;
  cost: string;
  risk: string;
  confidence: number;
  recommendation: string;
};

/** Decisions, not notifications. One card, everything the Head needs. */
export function DecisionCard({
  title,
  why,
  cost,
  risk,
  confidence,
  recommendation,
}: DecisionCardProps) {
  return (
    <GlassPanel className="p-6">
      <p className="text-xs font-semibold tracking-[0.18em] text-decision uppercase">
        Decision needed
      </p>
      <h3 className="mt-2 text-lg font-semibold text-paper">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-muted">{why}</p>
      <dl className="mt-5 grid grid-cols-3 gap-4 text-sm">
        <div>
          <dt className="text-faint">Cost</dt>
          <dd className="mt-1 font-medium text-paper tabular-nums">{cost}</dd>
        </div>
        <div>
          <dt className="text-faint">Risk</dt>
          <dd className="mt-1 font-medium text-paper">{risk}</dd>
        </div>
        <div>
          <dt className="text-faint">Confidence</dt>
          <dd className="mt-1 font-medium text-paper tabular-nums">
            {confidence}%
          </dd>
        </div>
      </dl>
      <p className="mt-5 border-l-2 border-live pl-3 text-sm text-paper">
        {recommendation}
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          className="rounded-full bg-live px-5 py-2 text-sm font-semibold text-ink-950 transition hover:brightness-110"
        >
          Approve
        </button>
        <button
          type="button"
          className="rounded-full border border-line px-5 py-2 text-sm font-medium text-paper transition hover:bg-ink-800"
        >
          Edit
        </button>
        <button
          type="button"
          className="rounded-full px-5 py-2 text-sm font-medium text-muted transition hover:text-risk"
        >
          Reject
        </button>
      </div>
    </GlassPanel>
  );
}
