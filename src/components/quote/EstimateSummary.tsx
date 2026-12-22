import type { CalcEstimateResult } from '@/lib/calcEstimate';
import { formatEstimateMoney } from '@/lib/calcEstimate';
import type { IdeaMode } from '@/lib/quote-types';

type Props = {
  estimate: CalcEstimateResult;
  projectLabel: string | null;
  pagesBand: string;
  essentialsCount: number;
  addonsCount: number;
  ideasCount: number;
  ideaMode: IdeaMode;
  contactHref: string;
  busy: boolean;
  canSubmit: boolean;
  onSubmit: () => void;
};

export function EstimateSummary({
  estimate,
  projectLabel,
  pagesBand,
  essentialsCount,
  addonsCount,
  ideasCount,
  ideaMode,
  contactHref,
  busy,
  canSubmit,
  onSubmit,
}: Props) {
  const totalLabel =
    estimate.pricedCount > 0 ? formatEstimateMoney(estimate.totalCents) : 'Quote on request';

  return (
    <aside className="cq-sum" aria-live="polite">
      <span className="px-tag">Live estimate</span>
      <div className="cq-sum-total">{totalLabel}</div>
      <p className="cq-sum-disclaimer">
        This is an estimate. For a confirmed, exact price, contact us.
      </p>
      <ul className="cq-sum-list">
        {projectLabel ? (
          <li>
            <span>Type</span>
            <span>{projectLabel}</span>
          </li>
        ) : null}
        <li>
          <span>Pages</span>
          <span>{pagesBand}</span>
        </li>
        <li>
          <span>Essentials</span>
          <span>{essentialsCount}</span>
        </li>
        <li>
          <span>Add-ons</span>
          <span>{addonsCount}</span>
        </li>
        <li>
          <span>Ideas</span>
          <span>
            {ideasCount} · {ideaMode === 'merge' ? 'merge' : 'pick one'}
          </span>
        </li>
        {estimate.unpricedCount > 0 ? (
          <li>
            <span>Quote on request</span>
            <span>{estimate.unpricedCount}</span>
          </li>
        ) : null}
        {estimate.rushPercent > 0 ? (
          <li>
            <span>Rush</span>
            <span>+{estimate.rushPercent}% ({formatEstimateMoney(estimate.rushCents)})</span>
          </li>
        ) : null}
      </ul>
      <div className="cq-sum-lines">
        {estimate.lines.slice(0, 8).map((l) => (
          <div key={l.id}>
            <span>{l.label}</span>
            <span>
              {l.kind === 'percent'
                ? `+${(l.priceCents || 0) / 100}%`
                : formatEstimateMoney(l.priceCents)}
            </span>
          </div>
        ))}
        {estimate.lines.length > 8 ? (
          <div>
            <span>+{estimate.lines.length - 8} more</span>
            <span />
          </div>
        ) : null}
      </div>
      <div className="cq-sum-ctas">
        <a className="ah-btn ah-btn-ghost" href={contactHref}>
          Contact us
        </a>
        <button
          type="button"
          className="ah-btn ah-btn-primary"
          disabled={busy || !canSubmit}
          onClick={onSubmit}
        >
          {busy ? 'Sending…' : 'Request exact quote'}
        </button>
      </div>
    </aside>
  );
}
