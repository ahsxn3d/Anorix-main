import type { QuoteOpt } from '@/lib/quote-types';
import { ADDON_GROUPS } from '@/lib/quote-types';
import { formatEstimateMoney } from '@/lib/calcEstimate';

type Props = {
  byGroup: Map<string, QuoteOpt[]>;
  selected: string[];
  onToggle: (id: string) => void;
};

export function AddonChips({ byGroup, selected, onToggle }: Props) {
  return (
    <div className="cq-addons">
      {ADDON_GROUPS.map((g) => {
        const rows = byGroup.get(g.key) || [];
        if (!rows.length) return null;
        return (
          <div key={g.key} className="cq-egroup">
            <h3 className="cq-subh">{g.title}</h3>
            <div className="cq-chips">
              {rows.map((o) => {
                const on = selected.includes(o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    className={`cq-chip${on ? ' is-on' : ''}`}
                    aria-pressed={on}
                    title={o.description}
                    onClick={() => onToggle(o.id)}
                  >
                    <span>{o.label}</span>
                    <span className="cq-badges">
                      <i className="cq-badge is-price">
                        {o.priceCents == null ? 'Price' : formatEstimateMoney(o.priceCents)}
                      </i>
                      {o.affectsTime ? <i className="cq-badge is-time">Time</i> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
