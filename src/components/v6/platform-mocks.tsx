import React from 'react';

const ink = '#070b14';
const cream = '#fffde2';
const coral = '#ff6b4c';
const dim = 'rgba(255,253,226,.45)';
const line = 'rgba(255,253,226,.14)';
const teal = '#2a9d8f';

function Frame({ children, title, sid }: { children: React.ReactNode; title: string; sid: string }) {
  const a = `pg1-${sid}`;
  const b = `pg2-${sid}`;
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <rect width="800" height="500" fill={ink} />
      <defs>
        <radialGradient id={a} cx="80%" cy="0%" r="70%">
          <stop offset="0%" stopColor={coral} stopOpacity="0.22" />
          <stop offset="100%" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={b} cx="10%" cy="100%" r="60%">
          <stop offset="0%" stopColor={teal} stopOpacity="0.16" />
          <stop offset="100%" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="500" fill={`url(#${a})`} />
      <rect width="800" height="500" fill={`url(#${b})`} />
      {children}
    </svg>
  );
}

function chrome() {
  return (
    <>
      <rect x="48" y="36" width="704" height="428" rx="18" fill="#0d1322" stroke={line} />
      <circle cx="76" cy="58" r="5" fill={coral} />
      <circle cx="96" cy="58" r="5" fill={cream} fillOpacity="0.35" />
      <circle cx="116" cy="58" r="5" fill={cream} fillOpacity="0.2" />
    </>
  );
}

/** Feature visuals for the platform showcase. */
export function FeatureMock({ scene, title, prefix = '' }: { scene: string; title: string; prefix?: string }) {
  if (scene === 'tutor') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        <rect x="80" y="110" width="400" height="300" rx="12" fill={ink} stroke={line} />
        <text x="100" y="148" fill={dim} fontSize="12" fontFamily="ui-sans-serif, system-ui" letterSpacing="2">WORKING</text>
        <text x="100" y="188" fill={cream} fontSize="22" fontFamily="ui-sans-serif, system-ui">3x + 5 = 20</text>
        <text x="100" y="222" fill={cream} fontSize="22" fontFamily="ui-sans-serif, system-ui">3x = 15</text>
        <text x="100" y="256" fill={coral} fontSize="22" fontFamily="ui-sans-serif, system-ui">x = ?</text>
        <rect x="500" y="150" width="220" height="120" rx="16" fill="rgba(255,107,76,.16)" stroke={coral} strokeOpacity="0.5" />
        <text x="520" y="198" fill={cream} fontSize="15" fontFamily="ui-sans-serif, system-ui">What did you</text>
        <text x="520" y="222" fill={cream} fontSize="15" fontFamily="ui-sans-serif, system-ui">do first?</text>
      </Frame>
    );
  }

  if (scene === 'practice') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={80 + i * 28} y={120 + i * 28} width="520" height="110" rx="14" fill="#0d1322" stroke={i === 2 ? coral : line} />
            <text x={104 + i * 28} y={162 + i * 28} fill={cream} fontSize="18" fontFamily="ui-sans-serif, system-ui">
              {i === 2 ? 'Come back to this one' : `Exercise ${i + 1}`}
            </text>
            <text x={104 + i * 28} y={190 + i * 28} fill={dim} fontSize="13" fontFamily="ui-sans-serif, system-ui">
              {i === 2 ? 'Kept because it was hard' : 'Practice card'}
            </text>
          </g>
        ))}
      </Frame>
    );
  }

  if (scene === 'memory') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        <line x1="140" y1="130" x2="140" y2="400" stroke={line} />
        {['Session', 'A hard spot', 'Practice later'].map((label, i) => (
          <g key={label}>
            <circle cx="140" cy={160 + i * 90} r="8" fill={i === 1 ? coral : cream} />
            <rect x="180" y={138 + i * 90} width="460" height="52" rx="12" fill="#0d1322" stroke={line} />
            <text x="200" y={170 + i * 90} fill={cream} fontSize="18" fontFamily="ui-sans-serif, system-ui">{label}</text>
          </g>
        ))}
      </Frame>
    );
  }

  if (scene === 'labs') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        <circle cx="400" cy="270" r="120" fill="none" stroke={line} />
        <circle cx="400" cy="270" r="70" fill="none" stroke={coral} strokeOpacity="0.7" />
        <circle cx="400" cy="270" r="10" fill={coral} />
        <circle cx="518" cy="240" r="8" fill={cream} />
        <circle cx="350" cy="190" r="6" fill={teal} />
        <text x="400" y="430" textAnchor="middle" fill={dim} fontSize="13" fontFamily="ui-sans-serif, system-ui" letterSpacing="2">SIMULATION</text>
      </Frame>
    );
  }

  if (scene === 'literature') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        {[0, 1, 2].map((i) => (
          <rect key={i} x={120 + i * 30} y={120 + i * 16} width="420" height="260" rx="8" fill="#0d1322" stroke={line} />
        ))}
        <text x="250" y="200" fill={cream} fontSize="20" fontFamily="ui-sans-serif, system-ui">A paper, in the same place</text>
        <rect x="250" y="230" width="260" height="8" fill={dim} />
        <rect x="250" y="250" width="200" height="8" fill={dim} />
        <rect x="250" y="270" width="230" height="8" fill={dim} />
      </Frame>
    );
  }

  if (scene === 'notes') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        <rect x="100" y="120" width="280" height="300" rx="12" fill={ink} stroke={line} />
        <rect x="130" y="160" width="220" height="8" fill={dim} />
        <rect x="130" y="184" width="180" height="8" fill={dim} />
        <rect x="130" y="208" width="200" height="8" fill={coral} fillOpacity="0.7" />
        <rect x="420" y="120" width="300" height="300" rx="12" fill="#0d1322" stroke={line} />
        <text x="444" y="180" fill={cream} fontSize="16" fontFamily="ui-sans-serif, system-ui">Source</text>
        <text x="444" y="214" fill={dim} fontSize="14" fontFamily="ui-sans-serif, system-ui">Where this note came from</text>
      </Frame>
    );
  }

  if (scene === 'diagrams') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        <circle cx="250" cy="250" r="36" fill="none" stroke={cream} />
        <circle cx="520" cy="180" r="36" fill="none" stroke={coral} />
        <circle cx="520" cy="340" r="36" fill="none" stroke={teal} />
        <line x1="286" y1="250" x2="484" y2="180" stroke={line} />
        <line x1="286" y1="250" x2="484" y2="340" stroke={line} />
        <text x="250" y="256" textAnchor="middle" fill={cream} fontSize="13" fontFamily="ui-sans-serif, system-ui">Core</text>
        <text x="520" y="186" textAnchor="middle" fill={cream} fontSize="13" fontFamily="ui-sans-serif, system-ui">A</text>
        <text x="520" y="346" textAnchor="middle" fill={cream} fontSize="13" fontFamily="ui-sans-serif, system-ui">B</text>
      </Frame>
    );
  }

  if (scene === 'tools') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        {['Inspect', 'Arrange', 'Export'].map((label, i) => (
          <g key={label}>
            <rect x={100 + i * 200} y="180" width="180" height="160" rx="16" fill={ink} stroke={i === 1 ? coral : line} />
            <text x={190 + i * 200} y="268" textAnchor="middle" fill={cream} fontSize="18" fontFamily="ui-sans-serif, system-ui">{label}</text>
          </g>
        ))}
      </Frame>
    );
  }

  if (scene === 'audience') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        <rect x="120" y="140" width="560" height="240" rx="16" fill={ink} stroke={line} />
        <text x="160" y="210" fill={cream} fontSize="26" fontFamily="ui-sans-serif, system-ui">For people who</text>
        <text x="160" y="250" fill={cream} fontSize="26" fontFamily="ui-sans-serif, system-ui">design systems.</text>
        <text x="160" y="300" fill={dim} fontSize="14" fontFamily="ui-sans-serif, system-ui">For people who design systems</text>
      </Frame>
    );
  }

  if (scene === 'briefs') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        <rect x="120" y="120" width="560" height="300" rx="16" fill={ink} stroke={line} />
        <text x="150" y="170" fill={dim} fontSize="12" fontFamily="ui-sans-serif, system-ui" letterSpacing="2">BRIEF</text>
        <text x="150" y="214" fill={cream} fontSize="24" fontFamily="ui-sans-serif, system-ui">The brief, kept honestly</text>
        <rect x="150" y="250" width="400" height="8" fill={dim} />
        <rect x="150" y="274" width="320" height="8" fill={dim} />
        <rect x="150" y="298" width="360" height="8" fill={dim} />
        <rect x="150" y="340" width="120" height="32" rx="16" fill={coral} />
      </Frame>
    );
  }

  if (scene === 'audits') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        {['Scope', 'Findings', 'Next pass'].map((label, i) => (
          <g key={label}>
            <rect x="120" y={130 + i * 90} width="560" height="70" rx="14" fill={ink} stroke={line} />
            <circle cx="160" cy={165 + i * 90} r="10" fill="none" stroke={i === 0 ? coral : cream} strokeWidth="2" />
            {i === 0 ? <circle cx="160" cy={165 + i * 90} r="5" fill={coral} /> : null}
            <text x="190" y={172 + i * 90} fill={cream} fontSize="18" fontFamily="ui-sans-serif, system-ui">{label}</text>
          </g>
        ))}
      </Frame>
    );
  }

  if (scene === 'studio') {
    return (
      <Frame title={title} sid={prefix + scene}>
        {chrome()}
        {['Now', 'Next', 'Later'].map((label, i) => (
          <g key={label}>
            <rect x={100 + i * 200} y="130" width="180" height="260" rx="14" fill={ink} stroke={i === 0 ? coral : line} />
            <text x={118 + i * 200} y="164" fill={dim} fontSize="12" fontFamily="ui-sans-serif, system-ui" letterSpacing="2">{label.toUpperCase()}</text>
            <rect x={118 + i * 200} y="190" width="144" height="48" rx="8" fill="#0d1322" stroke={line} />
            <rect x={118 + i * 200} y="250" width="144" height="48" rx="8" fill="#0d1322" stroke={line} />
          </g>
        ))}
      </Frame>
    );
  }

  /* honest / status and fallback */
  return (
    <Frame title={title} sid={prefix + scene}>
      {chrome()}
      <rect x="160" y="150" width="480" height="230" rx="18" fill={ink} stroke={line} />
      <text x="400" y="240" textAnchor="middle" fill={dim} fontSize="14" fontFamily="ui-sans-serif, system-ui" letterSpacing="3">ANORIX</text>
      <text x="400" y="290" textAnchor="middle" fill={cream} fontSize="32" fontFamily="ui-sans-serif, system-ui">The study OS</text>
      <rect x="250" y="320" width="300" height="2" fill={coral} />
    </Frame>
  );
}
