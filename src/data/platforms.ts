export type PlatformBadge = 'Early access' | 'Launching 2027';

export type PlatformVisual = {
  src: string;
  alt: string;
  caption: string;
};

export type PlatformBlock = { title: string; body: string };
export type PlatformTab = { id: string; label: string; title: string; body: string };
export type PlatformStep = { n: string; title: string; body: string };
export type PlatformRoadmap = { title: string; body: string; state: 'now' | 'next' | 'later' };
export type PlatformFaq = { q: string; a: string };

export type Platform = {
  slug: string;
  name: string;
  domain: string;
  badge: PlatformBadge;
  kicker: string;
  tagline: string;
  summary: string;
  what: string;
  status: string;
  next: string;
  story: string;
  intend: PlatformBlock[];
  tabs: PlatformTab[];
  steps: PlatformStep[];
  roadmap: PlatformRoadmap[];
  faqs: PlatformFaq[];
  videoNote: string;
  visual: PlatformVisual | null;
  href?: string;
  /** When false, the platform is parked and stays off the homepage and /platforms index. */
  visible: boolean;
};

/** Anorix platforms. Only entries with visible: true are listed as live. */
export const PLATFORMS: Platform[] = [
  {
    slug: 'science',
    name: 'Anorix Science',
    visible: false,
    domain: 'science.anorix.dev',
    badge: 'Launching 2027',
    kicker: 'Research',
    tagline: 'Simulations and a private research workspace.',
    summary:
      'A research platform for 3D labs, literature, and notes with provenance — so the work stays in one place.',
    what: 'Anorix Science is a private workspace for research: run a simulation, keep the papers beside it, and remember where a claim came from.',
    status: 'Launching 2027. Home at science.anorix.dev.',
    next: 'Labs, literature, and notes land together first.',
    story:
      'Science is the research seat of the Anorix system. science.anorix.dev is home for a workspace that holds simulations, literature, and notes with provenance — in one place, under your control.',
    intend: [
      { title: 'Simulations beside the notes', body: 'Run a lab and keep the thinking that goes with it, in the same workspace.' },
      { title: 'Papers in the same place', body: 'A private shelf for the literature you actually use.' },
      { title: 'Provenance, not just a notebook', body: 'Notes remember where a claim came from.' },
    ],
    tabs: [
      { id: 'labs', label: 'Labs', title: 'Simulations, in place', body: 'Run a lab and keep it next to the notes that belong with it.' },
      { id: 'literature', label: 'Literature', title: 'Papers in the same place', body: 'A private shelf for the papers you actually use, next to the work they inform.' },
      { id: 'notes', label: 'Notes', title: 'Provenance, not just a notebook', body: 'Every note can point back to where a claim came from.' },
      { id: 'workspace', label: 'Workspace', title: 'One private desk', body: 'Labs, literature, and notes in a single research workspace — yours.' },
    ],
    steps: [
      { n: '01', title: 'Open the workspace', body: 'One desk for the lab, the papers, and the notes.' },
      { n: '02', title: 'Run the simulation', body: 'Keep the experiment next to the thinking that goes with it.' },
      { n: '03', title: 'Pin the source', body: 'When a claim matters, the note remembers where it came from.' },
      { n: '04', title: 'Return to the work', body: 'Pick up the same desk the next time you sit down.' },
    ],
    roadmap: [
      { title: 'Now', state: 'now', body: 'The research workspace is taking shape, with science.anorix.dev as its home.' },
      { title: 'Next', state: 'next', body: 'Labs and literature, held together with the notes that explain them.' },
      { title: 'Later', state: 'later', body: 'The full Science workspace, launching 2027.' },
    ],
    faqs: [
      { q: 'What is Anorix Science?', a: 'A private research workspace: simulations, literature tools, and notes with provenance.' },
      { q: 'Where will it live?', a: 'science.anorix.dev is home for Anorix Science.' },
      { q: 'Who is it for?', a: 'People who need the lab, the papers, and the notes in one place — not scattered across tabs.' },
    ],
    videoNote: 'A lab, the paper beside it, and the note that remembers the source.',
    visual: null,
  },
  {
    slug: 'silicon',
    name: 'Anorix Silicon',
    visible: false,
    domain: 'silicon.anorix.dev',
    badge: 'Launching 2027',
    kicker: 'Systems',
    tagline: 'Tools for people who design systems.',
    summary:
      'A platform for systems and hardware work — interactive diagrams and design tools you can actually inspect.',
    what: 'Silicon is for people who need to see how a system fits together: draw it, inspect it, and keep the tools beside the diagram.',
    status: 'Launching 2027. Home at silicon.anorix.dev.',
    next: 'Diagrams first, then the tools around them.',
    story:
      'Silicon is the systems seat of Anorix. silicon.anorix.dev is home for tools that help you design and inspect systems — interactive diagrams, then the design tools that sit around them.',
    intend: [
      { title: 'Systems you can inspect', body: 'Diagrams you can read clearly, not a static poster of the architecture.' },
      { title: 'Design tools beside them', body: 'Inspect, arrange, and export — around the same drawing.' },
      { title: 'For people who design systems', body: 'Built for the work of seeing how the pieces fit.' },
    ],
    tabs: [
      { id: 'diagrams', label: 'Diagrams', title: 'Systems you can inspect', body: 'Draw a system and read it clearly — the structure, not a snapshot.' },
      { id: 'tools', label: 'Tools', title: 'Design tools, close at hand', body: 'Inspect, arrange, and export, around the same diagram.' },
      { id: 'audience', label: 'For whom', title: 'For people who design systems', body: 'A workspace for seeing how a system fits together, and keeping that view sharp.' },
      { id: 'inspect', label: 'Inspect', title: 'Look closer', body: 'Zoom a connection, follow a path, and keep the whole system in view.' },
    ],
    steps: [
      { n: '01', title: 'Start with the system', body: 'Put the diagram at the centre of the work.' },
      { n: '02', title: 'Inspect it', body: 'Follow a path, check a connection, keep the whole in view.' },
      { n: '03', title: 'Use the tools around it', body: 'Arrange, refine, and export from the same place.' },
      { n: '04', title: 'Come back to it', body: 'The system is still there, ready for the next pass.' },
    ],
    roadmap: [
      { title: 'Now', state: 'now', body: 'Silicon is taking shape, with silicon.anorix.dev as its home.' },
      { title: 'Next', state: 'next', body: 'Interactive diagrams you can inspect, then the tools around them.' },
      { title: 'Later', state: 'later', body: 'The full systems workspace, launching 2027.' },
    ],
    faqs: [
      { q: 'What is Anorix Silicon?', a: 'A software platform for systems and hardware work: interactive diagrams and the design tools around them.' },
      { q: 'Where will it live?', a: 'silicon.anorix.dev is home for Anorix Silicon.' },
      { q: 'Is this a hardware company?', a: 'No. Silicon is a software platform under Anorix, for people who design and inspect systems.' },
    ],
    videoNote: 'A system you can inspect, and the tools that sit beside it.',
    visual: null,
  },
  {
    slug: 'operator',
    name: 'Anorix Operator',
    visible: false,
    domain: 'operator.anorix.dev',
    badge: 'Launching 2027',
    kicker: 'Studio',
    tagline: 'The studio workspace for briefs, audits, and production.',
    summary:
      'A workspace for agency work — briefs, audits, and production tools, used on real Anorix projects first.',
    what: 'Operator keeps the brief, the audit, and the production notes in one studio workspace — so the work has a home.',
    status: 'Launching 2027. Home at operator.anorix.dev.',
    next: 'Briefs and audits first, proven on Anorix work.',
    story:
      'Operator is the studio seat of Anorix. operator.anorix.dev is home for a workspace that holds briefs, audits, and production — tools I will run my own client work with. If you want a site built, that still starts on the contact page.',
    intend: [
      { title: 'The brief, kept clearly', body: 'A home for the brief behind a piece of work, and what follows it.' },
      { title: 'Audits in production', body: 'Scope, findings, and the next pass, kept with the project.' },
      { title: 'Built for this studio first', body: 'Proven on Anorix work, then opened as a product.' },
    ],
    tabs: [
      { id: 'briefs', label: 'Briefs', title: 'The brief, in one place', body: 'The brief behind the work, and the thread that follows it, kept together.' },
      { id: 'audits', label: 'Audits', title: 'Audits as part of production', body: 'Scope, findings, and the next pass — sitting with the project, not in a side doc.' },
      { id: 'studio', label: 'Studio', title: 'Built for the studio first', body: 'Operator is proven on Anorix work, then opened for other teams.' },
      { id: 'production', label: 'Production', title: 'Production, together', body: 'Briefs, audits, and the making of the work, in one studio workspace.' },
    ],
    steps: [
      { n: '01', title: 'Start with the brief', body: 'The work has a home from the first conversation.' },
      { n: '02', title: 'Audit as you go', body: 'Findings stay with the project, ready for the next pass.' },
      { n: '03', title: 'Make the work', body: 'Production tools sit in the same workspace as the brief.' },
      { n: '04', title: 'Need a site built?', body: 'That path is unchanged: the contact form, a conversation, and a fixed quote.' },
    ],
    roadmap: [
      { title: 'Now', state: 'now', body: 'Operator is taking shape for Anorix work, with operator.anorix.dev as its home.' },
      { title: 'Next', state: 'next', body: 'Briefs and audits, used on real studio projects.' },
      { title: 'Later', state: 'later', body: 'The studio workspace, launching 2027.' },
    ],
    faqs: [
      { q: 'What is Anorix Operator?', a: 'A studio workspace for briefs, audits, and production — built for Anorix work first.' },
      { q: 'Where will it live?', a: 'operator.anorix.dev is home for Operator. The /helm path on this site leads here too.' },
      { q: 'I want a site built. Is this the start?', a: 'Start on the contact page. That is the path for client work: a conversation, then a fixed quote.' },
    ],
    videoNote: 'A brief, an audit, and the work that follows — in one studio workspace.',
    visual: null,
  },
];

export function getPlatform(slug: string) {
  return PLATFORMS.find((p) => p.slug === slug) ?? null;
}
