# UI Guidelines — Euclid Pro (Agent Quick Reference)

> **Purpose:** Concise UI rules for AI agents generating components. Full tokens in `../09-ux-design/Design_System.md`.

## Palette (use CSS vars, never raw hex)
- Page bg: `var(--bg-base)` (#F7F7F2). Cards: `var(--bg-white)` (#FFF).
- Text: `var(--color-text-primary)` (navy #0F3057), `var(--color-text-secondary)` (accessible teal #2A6F80).
- Brand teal `#458296` stays for the logo/"pro" wordmark, accent lines, charts, borders, and large display/support text.
- Primary CTA: `var(--color-primary)` (gold #E5A93C) with **navy text** (not white — WCAG).
- Status: success=#2E7D5B, warning=#E5A93C (darkened for text), danger=#C0392B, unknown=#9CA3AF.

## Fonts
- Display/headings: `var(--font-display)` = Sora.
- Body: `var(--font-body)` = IBM Plex Sans. RTL: IBM Plex Sans Arabic.
- Mono: `var(--font-mono)` = IBM Plex Mono.
- Mobile body ≥16px (prevents iOS zoom).

## Components (shadcn/Radix restyled)
- Cards: white bg, `--shadow-md`, `--radius-md`, no glassmorphism, no blur.
- Buttons: gold primary (navy text), teal secondary (outline), ghost, danger (red, white text).
- Inputs: 48px mobile, 44px tablet, 40px desktop. Focus ring: gold glow.
- Sidebar nav: active = gold left-border + gold icon + navy text. Tablet = drawer overlay.
- Tables: striped, sticky header, scroll inside container on tablet.
- Toasts (Sonner): colored left-border (teal/gold/red/navy).
- Charts (Recharts): series colors `--chart-1..6`. No neon.

## Responsive (HARD RULES)
- **Zero horizontal overflow at any width.** CI-tested via Playwright.
- `box-sizing: border-box` globally. All images `max-width: 100%`.
- Tables on mobile → card-list. Tables on tablet → scroll inside container.
- Modals on mobile → full-width bottom sheet. Modals on tablet → centered, max 90vw.
- Use CSS `clamp()` for fluid typography and spacing.

## RTL
- `[dir="rtl"]` on `<html>`. Logical properties only (`ms-*`, `me-*`, `ps-*`, `pe-*`).
- Directional icons mirrored: `[dir="rtl"] .icon-directional { transform: scaleX(-1) }`.

## Accessibility
- WCAG 2.2 AA minimum. Semantic HTML, heading hierarchy, visible focus rings.
- Every interactive element: `aria-label` or visible label.
- Status never by color alone — always text + icon.
- `prefers-reduced-motion` respected.

## Animation
- Subtle only: fade (150ms), hover scale (150ms), loading spinner (gold). No ambient motion.
- Player slide transitions: cross-fade 200ms. Quiz elements: staggered fade-up.
