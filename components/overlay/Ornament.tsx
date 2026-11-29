/** Small inline SVG ornaments (original): lotus divider and Paithani peacock-border band. */
export function LotusDivider({ className = "" }: { className?: string }) {
  return (
    <svg className={`ornament ${className}`} viewBox="0 0 240 24" aria-hidden>
      <path d="M0 12 H96" stroke="currentColor" strokeWidth="1" />
      <path d="M144 12 H240" stroke="currentColor" strokeWidth="1" />
      <g fill="currentColor">
        <path d="M120 2 C 126 8 126 16 120 22 C 114 16 114 8 120 2 Z" />
        <path d="M120 22 C 108 20 102 14 100 8 C 108 9 116 14 120 22 Z" opacity=".8" />
        <path d="M120 22 C 132 20 138 14 140 8 C 132 9 124 14 120 22 Z" opacity=".8" />
        <circle cx="90" cy="12" r="2" /><circle cx="150" cy="12" r="2" />
      </g>
    </svg>
  );
}

export function PaithaniBorder({ className = "" }: { className?: string }) {
  return (
    <svg className={`paithani ${className}`} viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden>
      <defs>
        <pattern id="paithani" width="30" height="30" patternUnits="userSpaceOnUse">
          <rect width="30" height="30" fill="#0B5D3B" />
          <path d="M15 4 C 20 10 20 18 15 26 C 10 18 10 10 15 4 Z" fill="#C9A227" />
          <circle cx="15" cy="14" r="3" fill="#1F6FB2" /><circle cx="15" cy="14" r="1.4" fill="#FF7722" />
          <path d="M0 2 H30 M0 28 H30" stroke="#C9A227" strokeWidth="1.5" />
        </pattern>
      </defs>
      <rect width="120" height="30" fill="url(#paithani)" />
    </svg>
  );
}
