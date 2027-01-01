import { DecisionActions } from "./decision-actions";
import { GlassPanel } from "./glass-panel";

type DecisionCardProps = {
  title: string;
  why: string;
  cost: string;
  risk: string;
  confidence: number;
  recommendation: string;
  approvalId?: string;
};

/** Decisions, not notifications. One card, everything the Head needs. */
export function DecisionCard({
  title,
  why,
  cost,
  risk,
  confidence,
  recommendation,
  approvalId,
}: DecisionCardProps) {
  return (
    <GlassPanel className="p-6">
      <p className="text-xs font-semibold tracking-[0.3em] text-decision uppercase">
        Decision needed
      </p>
      <h2 className="mt-3 text-xl font-semibold text-paper">{title}</h2>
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
          <dd className="mt-1 font-medium text-paper tabular-nums">{confidence}%</dd>
        </div>
      </dl>
      <p className="mt-5 border-l-2 border-live pl-4 text-sm leading-6 text-paper">
        {recommendation}
      </p>
      <div className="mt-6">
        {approvalId ? (
          <DecisionActions approvalId={approvalId} />
        ) : (
          <p className="text-xs text-faint">
            Example card — real decisions arrive with working Approve / Reject.
          </p>
        )}
      </div>
    </GlassPanel>
  );
}
