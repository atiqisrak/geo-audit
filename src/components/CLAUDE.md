# src/components — UI parts
- `TopBar.tsx`: left = tool name + 1-line outcome tagline. Right = `Built by Atiq Israk` (https://atiqisrak.space) · `All Tools` (https://atiqisrak.space/tools) · `GitHub` (https://github.com/atiqisrak/geo-audit).
- Tone: high-contrast editorial, outcome-first microcopy, zero fluff. Mobile-responsive, keyboard accessible (labels, focus rings, aria).
- Charts: hand-rolled inline SVG/CSS. Icons: lucide-react.
- Components are presentational; import logic from `@/lib`, never re-implement it. Client components need `'use client'`.
- System/variable fonts only; inline small assets.
