import { BUDGETS, CONTENT, GOALS, TIMELINES, type QuoteFormState } from '@/lib/quote-types';

type Props = {
  state: QuoteFormState;
  onPatch: (partial: Partial<QuoteFormState>) => void;
  onFile: (name: string | null, error?: string) => void;
};

export function ContactFields({ state, onPatch, onFile }: Props) {
  return (
    <div className="cq-grid">
      <label className="cq-field">
        <span className="ah-field-label">Name *</span>
        <input
          className="cq-input"
          required
          maxLength={120}
          value={state.name}
          onChange={(e) => onPatch({ name: e.target.value })}
        />
      </label>
      <label className="cq-field">
        <span className="ah-field-label">Email *</span>
        <input
          className="cq-input"
          type="email"
          required
          maxLength={200}
          value={state.email}
          onChange={(e) => onPatch({ email: e.target.value })}
        />
      </label>
      <label className="cq-field">
        <span className="ah-field-label">Phone / WhatsApp</span>
        <input
          className="cq-input"
          type="tel"
          maxLength={40}
          value={state.phone}
          onChange={(e) => onPatch({ phone: e.target.value })}
        />
      </label>
      <label className="cq-field">
        <span className="ah-field-label">Contact preference</span>
        <select
          className="cq-input"
          value={state.contactPref}
          onChange={(e) => onPatch({ contactPref: e.target.value as QuoteFormState['contactPref'] })}
        >
          <option value="email">Email</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="call">Call</option>
        </select>
      </label>
      <label className="cq-field">
        <span className="ah-field-label">Company / project</span>
        <input
          className="cq-input"
          maxLength={160}
          value={state.company}
          onChange={(e) => onPatch({ company: e.target.value })}
        />
      </label>
      <label className="cq-field">
        <span className="ah-field-label">Primary goal</span>
        <select
          className="cq-input"
          value={state.primaryGoal}
          onChange={(e) => onPatch({ primaryGoal: e.target.value })}
        >
          <option value="">Select…</option>
          {GOALS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </label>
      <label className="cq-field">
        <span className="ah-field-label">Budget range</span>
        <select
          className="cq-input"
          value={state.budgetRange}
          onChange={(e) => onPatch({ budgetRange: e.target.value })}
        >
          <option value="">Select…</option>
          {BUDGETS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </label>
      <label className="cq-field">
        <span className="ah-field-label">Target launch</span>
        <select
          className="cq-input"
          value={state.timeline}
          onChange={(e) => onPatch({ timeline: e.target.value })}
        >
          <option value="">Select…</option>
          {TIMELINES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </label>
      <label className="cq-field">
        <span className="ah-field-label">Content readiness</span>
        <select
          className="cq-input"
          value={state.contentReady}
          onChange={(e) => onPatch({ contentReady: e.target.value })}
        >
          <option value="">Select…</option>
          {CONTENT.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </label>
      <label className="cq-field cq-span2">
        <span className="ah-field-label">Reference links</span>
        <textarea
          className="cq-input cq-textarea"
          rows={2}
          placeholder="2–3 URLs and what you like about each"
          value={state.referenceLinks}
          onChange={(e) => onPatch({ referenceLinks: e.target.value })}
          maxLength={2000}
        />
      </label>
      <label className="cq-field cq-span2">
        <span className="ah-field-label">File upload (optional)</span>
        <input
          className="cq-input"
          type="file"
          accept=".pdf,.zip,.png,.jpg,.jpeg,.webp,.fig"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) {
              onFile(null);
              return;
            }
            if (f.size > 8 * 1024 * 1024) {
              onFile(null, 'File must be under 8MB. Share larger files after we reply.');
              e.target.value = '';
              return;
            }
            onFile(f.name);
          }}
        />
        <span className="cq-help">
          PDF, ZIP or images · max 8MB. We never ask for passwords. Filename is noted with your request.
          {state.attachmentName ? ` Selected: ${state.attachmentName}` : ''}
        </span>
      </label>
    </div>
  );
}
