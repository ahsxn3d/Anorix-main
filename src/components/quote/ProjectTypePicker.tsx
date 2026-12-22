import type { QuoteOpt } from '@/lib/quote-types';
import { formatEstimateMoney } from '@/lib/calcEstimate';

type Props = {
  options: QuoteOpt[];
  value: string | null;
  onChange: (id: string) => void;
};

export function ProjectTypePicker({ options, value, onChange }: Props) {
  return (
    <div className="cq-types" role="list">
      {options.map((o) => {
        const on = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="listitem"
            className={`cq-type${on ? ' is-on' : ''}`}
            aria-pressed={on}
            onClick={() => onChange(o.id)}
          >
            <strong>{o.label}</strong>
            <span>{o.description}</span>
            <span className="cq-badges">
              <i className="cq-badge">{o.priceCents == null ? 'Quote on request' : formatEstimateMoney(o.priceCents)}</i>
              {o.affectsTime ? <i className="cq-badge is-time">Time</i> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
