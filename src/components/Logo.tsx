/** The geo-audit mark. Same geometry as the extension icons (scripts/make-icons.mjs). */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden focusable="false" className="shrink-0">
      <circle cx="32" cy="32" r="32" fill="#111111" />
      <path
        d="M33 32H47A15 15 0 1 1 39.5 19.01"
        fill="none"
        stroke="#D4F16C"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44.99" cy="24.5" r="2.8" fill="#D4F16C" />
    </svg>
  );
}
