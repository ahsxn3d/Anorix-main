type Props = {
  value: string;
  onChange: (v: string) => void;
};

export function IdeaTextarea({ value, onChange }: Props) {
  return (
    <label className="cq-field">
      <span className="ah-field-label">Describe your idea</span>
      <textarea
        className="cq-input cq-textarea"
        rows={4}
        placeholder="Anything not listed — audience, must-haves, references…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={4000}
      />
    </label>
  );
}
