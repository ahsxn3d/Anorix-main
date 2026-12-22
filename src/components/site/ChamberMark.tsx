export function ChamberMark({
  title = "Anorix",
  className,
}: {
  title?: string;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label={`${title} — Chamber`}
    >
      <title>{title + " — Chamber"}</title>
      <path fill="#D8D5B0" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 45.04 36.39 L 32.00 28.86 L 32.00 20.08 L 45.04 27.61 Z" />
      <path fill="#B3B089" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 32.00 28.86 L 18.96 36.39 L 18.96 27.61 L 32.00 20.08 Z" />
      <path fill="#FFFDE2" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 32.00 13.17 L 57.00 27.61 L 45.04 27.61 L 32.00 20.08 Z" />
      <path fill="#FFFDE2" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 7.00 27.61 L 32.00 13.17 L 32.00 20.08 L 18.96 27.61 Z" />
      <path fill="#B3B089" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 57.00 36.39 L 45.04 36.39 L 45.04 27.61 L 57.00 27.61 Z" />
      <path fill="#B3B089" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 18.96 36.39 L 7.00 36.39 L 7.00 27.61 L 18.96 27.61 Z" />
      <path fill="#C24730" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 38.52 36.39 L 32.00 40.16 L 32.00 31.37 L 38.52 27.61 Z" />
      <path fill="#E2553A" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 25.48 36.39 L 25.48 27.61 L 32.00 31.37 L 32.00 40.16 Z" />
      <path fill="#FF6B4C" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 32.00 23.84 L 38.52 27.61 L 32.00 31.37 L 25.48 27.61 Z" />
      <path fill="#B3B089" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 57.00 36.39 L 32.00 50.83 L 32.00 42.04 L 57.00 27.61 Z" />
      <path fill="#D8D5B0" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 32.00 50.83 L 7.00 36.39 L 7.00 27.61 L 32.00 42.04 Z" />
      <path fill="#FFFDE2" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 57.00 27.61 L 32.00 42.04 L 32.00 35.14 L 45.04 27.61 Z" />
      <path fill="#FFFDE2" stroke="#0d1322" strokeWidth="0.32" strokeLinejoin="round" d="M 32.00 42.04 L 7.00 27.61 L 18.96 27.61 L 32.00 35.14 Z" />
    </svg>
  );
}
