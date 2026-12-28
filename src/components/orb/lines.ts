import { LINES_MORE, EMO_MORE, POOLS_MORE } from './lines-more';
/** Nex's voiced lines. Each id has a static file at /orb/voice/<id>.mp3 (ElevenLabs eleven_v3, premade voice "Chris", with delivery tags). */
export const LINES: Record<string, string> = {
  'hv-start-1': "Ooh, the big button. Click it and a project begins. Probably yours.",
  'hv-start-2': "Start a project. One click, and he starts sketching.",
  'hv-start-3': "That's the good button. I was hoping you'd find it.",
  'hv-start-again-1': "Changing your mind? It's allowed.",
  'hv-start-again-2': "Back again? The button's patient. So am I.",
  'hv-start-again-3': "Third time's the charm. Just saying.",
  'ck-start-1': "Excellent choice. I'll pretend I recommended it.",
  'ck-start-2': "And we're off. Tell him everything.",
  'hv-work-1': "The work. Proof, not promises.",
  'hv-work-2': "Go on, have a look. It's what he's proudest of.",
  'hv-menu-1': "The menu. Every page, one tap.",
  'hv-menu-2': "Looking for something? It's in here somewhere.",
  'hv-menu-3': "Menu. All the good pages live here.",
  'hv-contact-1': "The direct line. He actually reads these.",
  'hv-contact-2': "Contact. Quicker than you'd think.",
  'hv-pricing-1': "Fixed price. No surprise invoices.",
  'hv-pricing-2': "Compare away. I'll wait.",
  'hv-pricing-3': "Packages, or build your own. Both are fine.",
  'hv-send-1': "Send it. The scary part's over.",
  'hv-send-2': "One click and it's in his inbox.",
  'hv-product-1': "One of the Anorix products. Click for the full story.",
  'hv-product-2': "Hovering is free. So is clicking.",
  'hv-nori-1': "That's my page. Highly recommended. Very biased.",
  'hv-nori-2': "My playground. You can change my colour. Not my opinions.",
  'hv-work-3': "Real sites, real launches. Pick any.",
  'tb6': "You left. I didn't notice. I absolutely noticed.",
  'tb5': "Welcome back. I kept your seat warm. Glass is bad at that.",
  's-smoke2': "Smoke. Now you see me. Still do, actually.",
  's-mercury2': "Mercury. Reflective, in every sense.",
  's-aurora2': "Aurora mode. Very northern. Very lights.",
  's-coral2': "Coral. Warm, bright, and slightly overconfident.",
  's-pearl2': "Pearl mode. I'd like to speak to the manager.",
  's-ink2': "Back to basics. Ink glass never goes out of style.",
  'p-nori2': "My page. Everything here is about me. As it should be.",
  'p-contact2': "Write a line or two. He'll handle the rest.",
  'p-op2': "The studio's control room. I'm not allowed to press anything.",
  'p-sil2': "Systems, components, tokens. The tidy side of design.",
  'p-sci2': "Simulations and research. Big brain energy. Small orb approval.",
  'p-plat2': "One family, four products. I'm the unofficial mascot.",
  'p-about2': "The person behind the pixels. Also behind me, technically.",
  'h-start2': "Your turn. Tell him what you're building.",
  'h-faq2': "The questions everyone asks. I just saved you an email.",
  'h-price2': "Fixed prices. Rare on the internet. Enjoy it.",
  'h-work2': "The work. Every one of these survived launch day.",
  'h-srv2': "Design, code, motion. He does all of it. I do commentary.",
  'h-top2': "Welcome to Anorix. Websites that move, and one orb who won't stop talking.",
  'w3': "Oh, a visitor! I'm Nex. I come with the website. Like a free toaster.",
  'w2': "Hello. I'm Nex, the resident orb. I'll keep this brief. I'm mostly glass.",
  'w1': "Oh, hi. I'm Nex. Ahsan built me with Grok, Claude Code, Codex and Cursor. I'd thank them, but they'd want equity.",
  's-ink': "Ink glass. The classic. Like my first commit.",
  's-pearl': "Pearl. Elegant, expensive-looking, zero calories.",
  's-coral': "Coral! Freshly poured. Slightly spicy.",
  's-aurora': "Aurora. I contain an entire sky.",
  's-mercury': "Mercury. Shiny, chrome, a little dramatic.",
  's-smoke': "Smoke. I'm mysterious now. Don't ask.",
  'greet': "Hey, I'm Nex. I live here, rent-free. Tap me and I'll show you around.",
  't-home': "This is Anorix. Websites with motion, 3D, and one tiny glass guide. That's me.",
  't-services': "What he does: design, code, motion and 3D. Basically, he makes the internet less boring.",
  't-work': "Real projects, really shipped. Click one. They don't bite.",
  't-pricing': "Pricing. No mystery numbers. Pick a package, or build your own.",
  't-faq': "Questions? The answers live here. I memorised them. Mostly.",
  't-contact': "And this is where projects begin. Send a brief, say hi. That's the tour.",
  'j1': "Why did the website go to therapy? Too many unresolved promises.",
  'j3': "CSS is easy, they said. Then I met z-index.",
  'j4': "My favourite workout? Flexbox. Lots of stretching.",
  'j5': "Why do developers love dark mode? Because light attracts bugs.",
  'j6': "I'm not round because I'm lazy. I just have a very generous border radius.",
  'r-hi': "Oh! You found me.",
  'r-wow': "Easy! Glass, remember?",
  'r-sleepy': "Scroll whenever. I'll just glow quietly.",
  'r-back': "Oh! You moved. Show's back on.",
  'r-quiet': "Fine. Muted. Still glowing, though.",
  'r-menu': "Ooh, the menu. Choose wisely.",
  'tb1': "There you are! I alphabetised the pixels while you were gone.",
  'tb2': "Oh, hi again. I wasn't crying. That's just condensation.",
  'tb3': "Another tab was more fun? Rude. But I forgive you.",
  'p-about': "This is Ahsan. Sixteen, and technically my creator. Don't make it weird.",
  'p-platforms': "The Anorix family. Four products, one surname.",
  'p-science': "Anorix Science. Simulations, research, and zero lab coats.",
  'p-silicon': "Silicon is for people who design systems. Very nerdy. I'm into it.",
  'p-operator': "Operator runs the studio. Briefs, audits, production. It never sleeps. I do.",
  'p-contact': "Say hi. He replies faster than my loading screen.",
  'p-thanks': "Thanks for sending it over. It's with him now. He'll write back after a proper look.",
  'p-book': "Pick a time that suits you. He'll write back to confirm.",
  'p-nori': "My own page! Change my colours, not my personality.",
  'q1': "Fun fact: I'm ninety percent glass and ten percent bad jokes.",
  'q2': "Scrolling looks good on you, by the way.",
  'q4': "I tried push-ups once. I rolled away.",
  'q5': "Don't mind me. Just orbiting.",
};

/** Every emotion Nex can show. Face + body animation live in orb.css under [data-mood]. */
export const MOODS = ['idle', 'happy', 'curious', 'laugh', 'sleepy', 'surprised', 'wink', 'proud', 'embarrassed', 'thinking', 'excited', 'smug', 'sad', 'eyeroll'] as const;
export type Mood = (typeof MOODS)[number];

/** The emotion he wears while saying each voiced line. */
export const EMO: Record<string, Mood> = {
  'hv-start-1': 'excited',
  'hv-start-2': 'wink',
  'hv-start-3': 'happy',
  'hv-start-again-1': 'smug',
  'hv-start-again-2': 'wink',
  'hv-start-again-3': 'eyeroll',
  'ck-start-1': 'proud',
  'ck-start-2': 'excited',
  'hv-work-1': 'proud',
  'hv-work-2': 'happy',
  'hv-menu-1': 'thinking',
  'hv-menu-2': 'curious',
  'hv-menu-3': 'wink',
  'hv-contact-1': 'happy',
  'hv-contact-2': 'wink',
  'hv-pricing-1': 'smug',
  'hv-pricing-2': 'thinking',
  'hv-pricing-3': 'happy',
  'hv-send-1': 'excited',
  'hv-send-2': 'happy',
  'hv-product-1': 'curious',
  'hv-product-2': 'wink',
  'hv-nori-1': 'smug',
  'hv-nori-2': 'proud',
  'hv-work-3': 'curious',
  'tb6': 'eyeroll',
  'tb5': 'wink',
  's-smoke2': 'smug',
  's-mercury2': 'proud',
  's-aurora2': 'excited',
  's-coral2': 'excited',
  's-pearl2': 'smug',
  's-ink2': 'proud',
  'p-nori2': 'smug',
  'p-contact2': 'happy',
  'p-op2': 'sad',
  'p-sil2': 'happy',
  'p-sci2': 'excited',
  'p-plat2': 'smug',
  'p-about2': 'wink',
  'h-start2': 'happy',
  'h-faq2': 'thinking',
  'h-price2': 'wink',
  'h-work2': 'proud',
  'h-srv2': 'smug',
  'h-top2': 'proud',
  'w3': 'excited',
  'w2': 'smug',
  'w1': 'wink',
  's-ink': 'proud',
  's-pearl': 'smug',
  's-coral': 'excited',
  's-aurora': 'wink',
  's-mercury': 'proud',
  's-smoke': 'smug',
  'greet': 'happy',
  't-home': 'proud',
  't-services': 'proud',
  't-work': 'wink',
  't-pricing': 'thinking',
  't-faq': 'thinking',
  't-contact': 'excited',
  'j1': 'smug',
  'j3': 'eyeroll',
  'j4': 'proud',
  'j5': 'wink',
  'j6': 'smug',
  'r-hi': 'excited',
  'r-wow': 'surprised',
  'r-sleepy': 'sleepy',
  'r-back': 'surprised',
  'r-quiet': 'sad',
  'r-menu': 'thinking',
  'tb1': 'excited',
  'tb2': 'embarrassed',
  'tb3': 'sad',
  'p-about': 'proud',
  'p-platforms': 'proud',
  'p-science': 'excited',
  'p-silicon': 'wink',
  'p-operator': 'thinking',
  'p-contact': 'wink',
  'p-thanks': 'happy',
  'p-book': 'happy',
  'p-nori': 'smug',
  'q1': 'smug',
  'q2': 'wink',
  'q4': 'embarrassed',
  'q5': 'excited',
};

/** Rotating lines for when a visitor comes back from another tab. */
export const TAB_BACK = ['tb1', 'tb2', 'tb3', 'tb5', 'tb6'];

export const JOKES = ['j1', 'j3', 'j4', 'j5', 'j6'];
/** Things Nex volunteers on his own while you scroll (spaced out, a few per visit). */
export const QUIPS = ['q1', 'j3', 'q2', 'j5', 'q4', 'j4', 'q5', 'j1', 'j6'];
export const SOUND_KEY = 'nori:sound'; // session: 'on' | 'off', set by the intro gate
export const SOUND_EVENT = 'ah:sound-choice';
export const REACTIONS = ['r-hi', 'r-wow', 'r-back', 'r-sleepy', 'r-quiet', 'r-menu'];

/** A line is a voiced id from LINES, or plain text (shown, not spoken). */
export const lineOf = (x: string) => (LINES[x] ? { id: x, text: LINES[x] } : { id: null as string | null, text: x });

/** Home page tour, in scroll order. Steps whose section is missing are skipped. */
export const TOUR: { sel: string; line: string; label: string }[] = [
  { sel: '#top', line: 't-home', label: 'Home' },
  { sel: '#services', line: 't-services', label: 'Services' },
  { sel: '#platforms', line: 't-platforms', label: 'Platforms' },
  { sel: '#work', line: 't-work', label: 'Work' },
  { sel: '#pricing', line: 't-pricing', label: 'Pricing' },
  { sel: '#faq', line: 't-faq', label: 'FAQ' },
  { sel: '#start', line: 't-contact', label: 'Contact' },
];

/**
 * Page-aware lines. Nex takes a "seat" beside the heading of whichever section you're reading.
 * intro = first section; byId = sections with that id; seq = the 2nd, 3rd... sections in order.
 */
export type PageLines = { match: RegExp; intro?: string; byId?: Record<string, string>; seq?: string[] };
export const PAGES: PageLines[] = [
  { match: /^\/$/, intro: 't-home', byId: { services: 't-services', platforms: 't-platforms', work: 't-work', pricing: 't-pricing', faq: 't-faq', start: 't-contact' } },
  { match: /^\/about\/?$/, intro: 'p-about' },
  { match: /^\/platforms\/?$/, intro: 'p-platforms' },
  { match: /^\/platforms\/science/, intro: 'p-science' },
  { match: /^\/platforms\/silicon/, intro: 'p-silicon' },
  { match: /^\/platforms\/operator/, intro: 'p-operator' },
  { match: /^\/pricing/, intro: 't-pricing' },
  { match: /^\/faq/, intro: 't-faq' },
  { match: /^\/contact/, intro: 'p-contact' },
  { match: /^\/thank-you\/?$/, intro: 'p-thanks' },
  { match: /^\/book/, intro: 'p-book' },
  { match: /^\/work/, intro: 't-work' },
  { match: /^\/deployments/, intro: 't-work' },
  { match: /^\/project\//, intro: 'hv-work' },
  { match: /^\/blog\/?$/, intro: 'hv-blog' },
  { match: /^\/blog\//, intro: 'hv-blog' },
  { match: /^\/(sign-in|sign-up|forgot-password|reset-password)/, intro: 'au-hello' },
  { match: /^\/(privacy|terms|security)/, intro: 'The fine print. I\u2019ll keep quiet.' },
];

/**
 * Variety: every trigger has a pool of voiced variants. pickLine() chooses at random, never the last one
 * used for that trigger, and prefers lines this visitor hasn't heard yet this session.
 */
export const POOLS: Record<string, string[]> = {
  welcome: ['w1', 'w2', 'w3'],
  't-home': ['t-home', 'h-top2'],
  't-services': ['t-services', 'h-srv2'],
  't-work': ['t-work', 'h-work2'],
  't-pricing': ['t-pricing', 'h-price2'],
  't-faq': ['t-faq', 'h-faq2'],
  't-contact': ['t-contact', 'h-start2'],
  'p-about': ['p-about', 'p-about2'],
  'p-platforms': ['p-platforms', 'p-plat2'],
  'p-science': ['p-science', 'p-sci2'],
  'p-silicon': ['p-silicon', 'p-sil2'],
  'p-operator': ['p-operator', 'p-op2'],
  'p-contact': ['p-contact', 'p-contact2'],
  'p-nori': ['p-nori', 'p-nori2'],
  's-ink': ['s-ink', 's-ink2'],
  's-pearl': ['s-pearl', 's-pearl2'],
  's-coral': ['s-coral', 's-coral2'],
  's-aurora': ['s-aurora', 's-aurora2'],
  's-mercury': ['s-mercury', 's-mercury2'],
  's-smoke': ['s-smoke', 's-smoke2'],
  tab: TAB_BACK,
  // v7: things you hover / click. '<key>' = first time, '<key>-again' = you came back to it
  'hv-start': ['hv-start-1', 'hv-start-2', 'hv-start-3'],
  'hv-start-again': ['hv-start-again-1', 'hv-start-again-2', 'hv-start-again-3'],
  'ck-start': ['ck-start-1', 'ck-start-2'],
  'hv-work': ['hv-work-1', 'hv-work-2', 'hv-work-3'],
  'hv-menu': ['hv-menu-1', 'hv-menu-2', 'hv-menu-3'],
  'hv-contact': ['hv-contact-1', 'hv-contact-2'],
  'hv-pricing': ['hv-pricing-1', 'hv-pricing-2', 'hv-pricing-3'],
  'hv-send': ['hv-send-1', 'hv-send-2'],
  'hv-product': ['hv-product-1', 'hv-product-2'],
  'hv-nori': ['hv-nori-1', 'hv-nori-2'],
};

// v7 voiced backlog variants join the same pools.
Object.assign(LINES, LINES_MORE);
Object.assign(EMO, EMO_MORE);
for (const [k, v] of Object.entries(POOLS_MORE)) POOLS[k] = [...(POOLS[k] || []), ...v];

// Sign-in / sign-up / password pages: hover hints (data-nori="au-*"). Text only for now (no clip), shown as his caption.
const AUTH_LINES: Record<string, string> = {
  'au-hello': 'Sign in here. Hover anything and I\u2019ll tell you what it does.',
  'au-email-in': 'The email you signed up with.',
  'au-pass-in': 'Your password. Tap the eye to check what you typed.',
  'au-forgot': 'Forgot it? I\u2019ll email you a reset link.',
  'au-go-in': 'That signs you in and opens your account.',
  'au-google': 'Google works too. No new password needed.',
  'au-github': 'GitHub works. Only a verified GitHub email gets in.',
  'au-name': 'Optional. It\u2019s what I\u2019ll call you.',
  'au-email-up': 'You\u2019ll sign in with this, and reset links go here.',
  'au-pass-up': 'Eight characters or more. Only a secure hash of it is stored.',
  'au-terms': 'Give the Terms and Privacy policy a read before you tick this.',
  'au-go-up': 'That creates your account and signs you in.',
  'au-email-reset': 'If an account uses this email, the reset link goes there.',
  'au-go-reset': 'One reset link. It works once and expires in an hour.',
  'au-pass-new': 'Eight characters or more.',
  'au-pass-again': 'Type it again so a typo can\u2019t lock you out.',
  'au-go-save': 'Saves it. The old password stops working.',
};
Object.assign(LINES, AUTH_LINES);
for (const id of Object.keys(AUTH_LINES)) { POOLS[`hv-${id}`] = [id]; if (!EMO[id]) EMO[id] = id === 'au-hello' ? 'happy' : id === 'au-forgot' ? 'wink' : 'curious'; }

// Client dashboard (/account): hover hints (data-nori="cd-*"). Text only, no new voice clips.
const ACCOUNT_LINES: Record<string, string> = {
  'cd-hello': 'Your dashboard. What\u2019s in, and what\u2019s next.',
  'cd-overview': 'Your overview. A look at the project, orders and next steps.',
  'cd-orders': 'Orders you\u2019ve started. Stages live here once a brief is in.',
  'cd-packages': 'Packages tied to your account.',
  'cd-invoices': 'Quotes, invoices and receipts, when there are any.',
  'cd-meetings': 'Calls and reviews you book with the studio.',
  'cd-inbox': 'Messages between you and the studio.',
  'cd-files': 'Previews and files shared on an order.',
  'cd-profile': 'Your profile, notifications and sign-in details.',
  'cd-signout': 'Signs you out and takes you back to the site.',
  'cd-back': 'Leaves your account and goes back to the Anorix site.',
  'cd-acct': 'Your profile and sign out are in this menu.',
  'cd-more': 'The rest of your account is in here.',
  'cd-brief': 'Start a brief and I\u2019ll walk it through with the studio.',
  'cd-packages-go': 'See what Anorix offers.',
  'cd-meeting-go': 'Book a time to talk through a brief.',
  'cd-inbox-go': 'Your inbox. Empty until a conversation starts.',
  'cd-status': 'No project yet, start a brief.',
  'cd-orders-view': 'Open the full orders list.',
  'cd-map': 'The shape of a project, ready to fill in when work begins.',
  'cd-filter': 'Filter orders by stage, once you have some.',
  'cd-empty-orders': 'No orders yet. A brief is the first step.',
  'cd-empty-packages': 'No packages on the account yet.',
  'cd-empty-invoices': 'Nothing to settle right now.',
  'cd-empty-meetings': 'No meetings booked.',
  'cd-empty-inbox': 'No messages yet.',
  'cd-inbox-list': 'Your conversations with the studio.',
  'cd-inbox-thread': 'This conversation. Offers and messages land here.',
  'cd-inbox-composer': 'Sending is not connected yet.',
  'cd-inbox-offer': 'A custom offer from the studio. Read it before you decide.',
  'cd-inbox-accept': 'Accepting will be connected in the next step.',
  'cd-inbox-decline': 'Declining will be connected in the next step.',
  'cd-inbox-change': 'Ask for a change. Sending that request is not connected yet.',
  'cd-inbox-meeting': 'Book a time to talk through the work.',
  'cd-inbox-search': 'Search your conversations.',
  'cd-inbox-send': 'Sending is not connected yet.',
  'cd-inbox-estimate': 'Opens the pinned estimate for this request.',
  'cd-empty-files': 'No files yet. They land here once work begins.',
};
Object.assign(LINES, ACCOUNT_LINES);
for (const id of Object.keys(ACCOUNT_LINES)) { POOLS[`hv-${id}`] = [id]; if (!EMO[id]) EMO[id] = id === 'cd-signout' ? 'wink' : id === 'cd-brief' ? 'excited' : 'curious'; }


/**
 * Which interactive thing is this? An explicit data-nori="key" wins; otherwise a small selector map.
 * Returns a pool key without the 'hv-' prefix, or null.
 */
/** Feature blocks on product pages: matched by their heading text, so copy edits keep working. */
const FEATURES: Record<string, string[]> = {
  'f-sci-labs': ['simulations beside the notes', 'simulations in place', 'run the simulation'],
  'f-sci-papers': ['papers in the same place'],
  'f-sci-prov': ['provenance not just a notebook', 'pin the source'],
  'f-sci-desk': ['one private desk', 'open the workspace', 'return to the work'],
  'f-sil-inspect': ['systems you can inspect', 'look closer', 'inspect it', 'start with the system'],
  'f-sil-tools': ['design tools beside them', 'design tools close at hand', 'use the tools around it'],
  'f-sil-who': ['for people who design systems', 'come back to it'],
  'f-op-brief': ['the brief kept clearly', 'the brief in one place', 'start with the brief'],
  'f-op-audit': ['audits in production', 'audits as part of production', 'audit as you go'],
  'f-op-studio': ['built for this studio first', 'built for the studio first', 'production together', 'make the work'],
  'f-op-site': ['need a site built'],
  'f-roadmap': ['now', 'next', 'later'],
};
const TAB_LABELS: Record<string, string> = {
  labs: 'f-sci-labs', literature: 'f-sci-papers', notes: 'f-sci-prov', workspace: 'f-sci-desk',
  diagrams: 'f-sil-inspect', tools: 'f-sil-tools', 'for whom': 'f-sil-who', inspect: 'f-sil-inspect',
  briefs: 'f-op-brief', audits: 'f-op-audit', studio: 'f-op-studio', production: 'f-op-studio',
};
const FEAT_BY_TITLE = new Map<string, string>();
for (const [k, arr] of Object.entries(FEATURES)) for (const t of arr) FEAT_BY_TITLE.set(t, k);
const norm = (t: string) => t.toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
function featureTarget(el: Element, plat?: string): { key: string; node: HTMLElement } | null {
  if (!plat) return null;
  let n: HTMLElement | null = el instanceof HTMLElement ? el : el.parentElement;
  for (let i = 0; n && i < 5; i++, n = n.parentElement) {
    if (n.matches('main, section, body')) return null;
    const hs = n.querySelectorAll('h2, h3, h4');
    if (hs.length > 1) return null;
    if (hs.length === 1) {
      const key = FEAT_BY_TITLE.get(norm(hs[0].textContent || ''));
      return key && POOLS[`hv-${key}`] ? { key, node: n } : null;
    }
  }
  return null;
}

export function noriTarget(el: Element): { key: string; node: HTMLElement } | null {
  const tagged = el.closest<HTMLElement>('[data-nori]');
  if (tagged) return { key: tagged.dataset.nori || '', node: tagged };
  const node = el.closest<HTMLElement>('a, button, [role="button"]');
  if (el.closest('.nori, .nori-pill')) return null;
  const plat = /^\/platforms\/([a-z-]+)/.exec(location.pathname)?.[1];
  if (!node) return featureTarget(el, plat);
  if (plat && node.closest('main, .ah-page') && !node.closest('header, nav, footer, .v6h-menu')) {
    const t = norm((node.textContent || '').replace(/^\s*\d+/, ''));
    if (/[?]\s*[+\u2013-]?\s*$/.test(node.textContent || '')) return { key: 'faq', node };
    const lab = TAB_LABELS[t];
    if (lab && POOLS[`hv-${lab}`]) return { key: lab, node };
    for (const [title, key] of FEAT_BY_TITLE) if (title.length > 5 && t.startsWith(title) && POOLS[`hv-${key}`]) return { key, node };
    const slug = /\/platforms\/([a-z-]+)/.exec(node.getAttribute('href') || '')?.[1] || plat;
    if (POOLS[`hv-pcta-${slug}`]) return { key: `pcta-${slug}`, node };
  }
  const txt = (node.textContent || '').trim().toLowerCase();
  const href = node.getAttribute('href') || '';
  if (/start a project|start your project|get started/.test(txt)) return { key: 'start', node };
  if (node.matches('.v6h-menu')) return { key: 'menu', node };
  if (node.matches('.v6h-pill') || /^contact\b/.test(txt)) return { key: 'contact', node };
  if (href === '/nori' || href === '/nex' || href.startsWith('/nex?')) return { key: 'nori', node };
  if (node.closest('form') && (node.getAttribute('type') === 'submit' || /^send/.test(txt))) return { key: 'send', node };
  if (/see the work|view work|all work/.test(txt) || href.startsWith('/work') || href.startsWith('/deployments') || href.startsWith('/project/')) return { key: 'work', node };
  if (href.startsWith('/platforms/') || node.closest('#platforms')) return { key: 'product', node };
  if (href.startsWith('/pricing') || node.closest('#pricing')) return { key: 'pricing', node };
  if (href.startsWith('mailto:')) return { key: 'mail', node };
  if (/github\.com|x\.com|twitter\.com|linkedin\.com|instagram\.com|dribbble\.com|behance\.net/.test(href)) return { key: 'social', node };
  if (node.closest('#faq, .faq, details')) return { key: 'faq', node };
  if (href === '/' && node.closest('header')) return { key: 'logo', node };
  if (href.startsWith('/about')) return { key: 'about', node };
  if (href.startsWith('/blog')) return { key: 'blog', node };
  if (node.hasAttribute('download') || /\.pdf$/.test(href)) return { key: 'download', node };
  return null;
}

export function pickLine(key: string): string | null {
  const pool = (POOLS[key] || [key]).filter((id) => LINES[id]);
  if (!pool.length) return null;
  let heard: string[] = [], last: Record<string, string> = {};
  try { heard = JSON.parse(sessionStorage.getItem('nori:heard') || '[]'); last = JSON.parse(sessionStorage.getItem('nori:last') || '{}'); } catch { /* */ }
  let cands = pool.filter((id) => id !== last[key]);
  if (!cands.length) cands = pool;
  const fresh = cands.filter((id) => !heard.includes(id));
  const from = fresh.length ? fresh : cands;
  const id = from[Math.floor(Math.random() * from.length)];
  try {
    last[key] = id; sessionStorage.setItem('nori:last', JSON.stringify(last));
    if (!heard.includes(id)) sessionStorage.setItem('nori:heard', JSON.stringify([...heard, id].slice(-80)));
  } catch { /* */ }
  return id;
}
