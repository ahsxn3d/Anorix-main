import type { IdeaMode, QuoteOpt } from '@/lib/quote-types';

type Props = {
  options: QuoteOpt[];
  selected: string[];
  mode: IdeaMode;
  onToggle: (id: string) => void;
  onMode: (mode: IdeaMode) => void;
};

export function IdeaChips({ options, selected, mode, onToggle, onMode }: Props) {
  return (
    <div className="cq-ideas">
      <div className="cq-mode" role="group" aria-label="Idea mode">
        <button
          type="button"
          className={`cq-mode-btn${mode === 'merge' ? ' is-on' : ''}`}
          aria-pressed={mode === 'merge'}
          onClick={() => onMode('merge')}
        >
          Merge ideas
        </button>
        <button
          type="button"
          className={`cq-mode-btn${mode === 'pick_one' ? ' is-on' : ''}`}
          aria-pressed={mode === 'pick_one'}
          onClick={() => onMode('pick_one')}
        >
          Pick one
        </button>
      </div>
      <div className="cq-chips">
        {options.map((o) => {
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
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
