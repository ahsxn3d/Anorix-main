import type { QuoteOpt } from '@/lib/quote-types';
import { ESSENTIAL_GROUPS } from '@/lib/quote-types';
import { formatEstimateMoney } from '@/lib/calcEstimate';

type Props = {
  byGroup: Map<string, QuoteOpt[]>;
  projectType: string | null;
  selected: string[];
  pagesBand: string;
  onToggle: (id: string) => void;
  onPagesBand: (band: string) => void;
};

export function EssentialsList({ byGroup, projectType, selected, pagesBand, onToggle, onPagesBand }: Props) {
  if (!projectType) {
    return <p className="cq-help">Select a project type to see essentials.</p>;
  }

  const show = (g: (typeof ESSENTIAL_GROUPS)[number]) => {
    if (!g.types) return true;
    return g.types.includes(projectType);
  };

  return (
    <div className="cq-essentials">
      <div className="cq-field">
        <span className="ah-field-label">Number of unique pages</span>
        <div className="cq-seg" role="group" aria-label="Page band">
          {['1', '2–5', '6–10', '11–20', '20+'].map((b) => (
            <button
              key={b}
              type="button"
              className={`cq-seg-btn${pagesBand === b ? ' is-on' : ''}`}
              aria-pressed={pagesBand === b}
              onClick={() => onPagesBand(b)}
            >
              {b}
            </button>
          ))}
        </div>
      </div>
      {ESSENTIAL_GROUPS.filter(show).map((g) => {
        const rows = (byGroup.get(g.key) || []).filter((o) => o.id !== 'es-pages-band');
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
                      <i className="cq-badge">{o.priceCents == null ? 'QoR' : formatEstimateMoney(o.priceCents)}</i>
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
