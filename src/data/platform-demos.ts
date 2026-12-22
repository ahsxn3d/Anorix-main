export type ChatTurn = { role: 'user' | 'tutor'; text: string };
export type ChatPrompt = { id: string; label: string; turns: ChatTurn[] };

export type PlatformDemo =
  | { kind: 'chat'; title: string; note: string; prompts: ChatPrompt[] }
  | { kind: 'ui'; title: string; note: string; panes: { id: string; label: string; heading: string; body: string; scene: string }[] };

export const PLATFORM_DEMOS: Record<string, PlatformDemo> = {
  science: {
    kind: 'ui',
    title: 'Anorix Science',
    note: 'Labs, literature, notes.',
    panes: [
      { id: 'labs', label: 'Labs', heading: 'Simulations, in place', body: 'Run a lab and keep the notes that belong with it, in the same workspace.', scene: 'labs' },
      { id: 'literature', label: 'Literature', heading: 'Papers in the same place', body: 'A private shelf for the papers you actually use, next to the work they inform.', scene: 'literature' },
      { id: 'notes', label: 'Notes', heading: 'Provenance, not just a notebook', body: 'Notes remember where a claim came from.', scene: 'notes' },
    ],
  },
  silicon: {
    kind: 'ui',
    title: 'Anorix Silicon',
    note: 'Inspect the system.',
    panes: [
      { id: 'diagrams', label: 'Diagrams', heading: 'Systems you can inspect', body: 'Draw a system and read it clearly — the structure, not a snapshot.', scene: 'diagrams' },
      { id: 'tools', label: 'Tools', heading: 'Design tools, close at hand', body: 'Inspect, arrange, and export, around the same diagram.', scene: 'tools' },
      { id: 'audience', label: 'For whom', heading: 'For people who design systems', body: 'A workspace for seeing how a system fits together.', scene: 'audience' },
    ],
  },
  operator: {
    kind: 'ui',
    title: 'Anorix Operator',
    note: 'Briefs, audits, production.',
    panes: [
      { id: 'briefs', label: 'Briefs', heading: 'The brief, in one place', body: 'The brief behind the work, and the thread that follows it, kept together.', scene: 'briefs' },
      { id: 'audits', label: 'Audits', heading: 'Audits as part of production', body: 'Scope, findings, and the next pass — sitting with the project.', scene: 'audits' },
      { id: 'studio', label: 'Studio', heading: 'Built for the studio first', body: 'Operator is proven on Anorix work, then opened for other teams.', scene: 'studio' },
    ],
  },
};

export function getPlatformDemo(slug: string) {
  return PLATFORM_DEMOS[slug] ?? null;
}
