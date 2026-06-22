# Design System — Euclid Pro

> **Phase:** 9 — User Experience Design
> **Theme:** Deep Technical Trust & Innovation — light corporate palette.
> **Source:** Stakeholder-provided brand palette (2026-06-05), extended with semantic tokens.
> **Framework:** Tailwind CSS 4 + shadcn/Radix UI primitives restyled with these tokens.
> **Companions:** `UX_Guidelines.md`, `Wireframe_Specifications.md`, `Accessibility_Guidelines.md`.

---

## 1. Brand Palette (stakeholder-provided, canonical)

### 1.1 Core Blues & Teals — authority and trust
| Token | Hex | Usage |
| --- | --- | --- |
| `--brand-navy` | `#0F3057` | Primary text, structural lines, headings, dark icon fills |
| `--brand-teal` | `#458296` | "pro" brand text, logo/icon support color, chart/accent fills, borders, large display/support text |
| `--brand-cyan-mid` | `#2A6F80` | Accessible teal for secondary body text, links, nav labels, chart secondary fill, hover tint |

### 1.2 AI & Glow Accents — innovation and competence
| Token | Hex | Usage |
| --- | --- | --- |
| `--brand-gold` | `#E5A93C` | Primary CTA, AI indicators, active nav, progress bar, compliance-pass |
| `--brand-glow` | `#F9E49B` | Gold halos, hover-state glow, supplemental focus glow, tooltip accent |

### 1.3 Supporting Elements — structure and contrast
| Token | Hex | Usage |
| --- | --- | --- |
| `--brand-charcoal` | `#1C2A39` | Fine lines, dense graph intersections, code blocks, footer text |

### 1.4 Backgrounds — clean, warm, light
| Token | Hex | Usage |
| --- | --- | --- |
| `--bg-base` | `#F7F7F2` | Page background (center of radial gradient) |
| `--bg-surface` | `#F4F5F0` | Card/panel surfaces, sidebar |
| `--bg-subtle` | `#E1E3DC` | Faint geometric patterns, table stripe, divider, disabled bg |
| `--bg-white` | `#FFFFFF` | Elevated cards, inputs, modals, player content area |

---

## 2. Semantic Color Tokens

Built on top of the brand palette, used directly in components.

```css
:root {
  /* Backgrounds */
  --color-bg-page:        #F7F7F2;
  --color-bg-surface:     #F4F5F0;
  --color-bg-elevated:    #FFFFFF;
  --color-bg-subtle:      #E1E3DC;
  --color-bg-sidebar:     #F4F5F0;
  --color-bg-input:       #FFFFFF;
  --color-bg-disabled:    #E1E3DC;

  /* Text */
  --color-text-primary:   #0F3057;
  --color-text-secondary: #2A6F80;
  --color-text-muted:     #586D7B;
  --color-text-inverse:   #FFFFFF;
  --color-text-on-gold:   #0F3057;   /* navy on gold for WCAG AA (6.37:1) */

  /* Borders */
  --color-border-default: #D4D6D0;
  --color-border-subtle:  #E1E3DC;
  --color-border-focus:   #458296;
  --color-border-gold:    #E5A93C;

  /* Interactive / CTA */
  --color-primary:        #E5A93C;   /* gold — primary buttons, active states */
  --color-primary-hover:  #D4962F;   /* darkened gold */
  --color-primary-glow:   #F9E49B;   /* decorative halos and supplemental focus glow */
  --color-secondary:      #2A6F80;   /* accessible teal — secondary buttons, links */
  --color-secondary-hover:#235D6D;

  /* Status */
  --color-success:        #2E7D5B;   /* green — compliant, passed, completed */
  --color-success-bg:     #E8F5EE;
  --color-warning:        #E5A93C;   /* gold/amber — lapsing, attention */
  --color-warning-bg:     #FEF7E6;
  --color-danger:         #C0392B;   /* red — lapsed, failed, destructive */
  --color-danger-bg:      #FDECEA;
  --color-info:           #0F3057;   /* navy — informational */
  --color-info-bg:        #E8EDF2;
  --color-unknown:        #9CA3AF;   /* gray — unknown state */
  --color-unknown-bg:     #F3F4F6;

  /* Charts (ordered series) */
  --chart-1:              #0F3057;
  --chart-2:              #458296;
  --chart-3:              #2A6F80;
  --chart-4:              #E5A93C;
  --chart-5:              #1C2A39;
  --chart-6:              #6B7F8C;

  /* Compliance matrix cells */
  --matrix-compliant:     #2E7D5B;
  --matrix-lapsing:       #E5A93C;
  --matrix-lapsed:        #C0392B;
  --matrix-unknown:       #D4D6D0;
}
```

### Dark mode
Not planned for MVP. The palette is light-only. If needed later, map semantic tokens to dark equivalents; the brand palette inverts (navy becomes card bg, cream becomes text).

---

## 3. Typography

### 3.1 Font stack
| Role | Family | Source | Fallback | Note |
| --- | --- | --- | --- | --- |
| Display / headings | **Sora** | Google Fonts | `system-ui, -apple-system, sans-serif` | Warm geometric; modern trust feel |
| Body / UI | **IBM Plex Sans** | Google Fonts | `'Helvetica Neue', Arial, sans-serif` | Humanist, excellent readability, multilingual |
| RTL (Arabic/Urdu/Pashto) | **IBM Plex Sans Arabic** | Google Fonts | `'Noto Sans Arabic', sans-serif` | Same family for visual consistency |
| Mono (code/IDs) | **IBM Plex Mono** | Google Fonts | `'Courier New', monospace` | Audit log entries, certificate numbers |

### 3.2 Type scale (rem, base 16px)
| Token | Size | Weight | Line-height | Use |
| --- | --- | --- | --- | --- |
| `--text-display` | 2rem (32px) | 700 | 1.2 | Hero headings (dashboard welcome, login title) |
| `--text-h1` | 1.5rem (24px) | 600 | 1.3 | Page titles |
| `--text-h2` | 1.25rem (20px) | 600 | 1.35 | Section headings, card titles |
| `--text-h3` | 1.125rem (18px) | 600 | 1.4 | Sub-sections |
| `--text-body` | 0.9375rem (15px) | 400 | 1.6 | Default body text |
| `--text-body-sm` | 0.8125rem (13px) | 400 | 1.5 | Table cells, secondary info |
| `--text-caption` | 0.75rem (12px) | 400 | 1.4 | Timestamps, badges, fine print |
| `--text-label` | 0.8125rem (13px) | 500 | 1.2 | Form labels, nav items |

### 3.3 Typography rules
- Headings: Sora, `--color-text-primary` (#0F3057).
- Body: IBM Plex Sans, `--color-text-primary` for primary, `--color-text-secondary` (#2A6F80) for supporting.
- Links: `--color-secondary` (#2A6F80), underline on hover.
- Gold accents: use as fill, border, icon, or metric accent paired with navy/ink text; never use gold as standalone body, link, or metric text on light backgrounds.
- RTL: `direction: rtl; font-family: 'IBM Plex Sans Arabic', ...;` applied via `[dir="rtl"]` attribute on `<html>`.

---

## 4. Spacing & Layout

### 4.1 Spacing scale (px, 4px base)
| Token | px | Use |
| --- | --- | --- |
| `--space-1` | 4 | Inline icon gap |
| `--space-2` | 8 | Tight inner padding, badge padding |
| `--space-3` | 12 | Input padding, compact card inner |
| `--space-4` | 16 | Default card padding, form gap |
| `--space-5` | 20 | Section separator |
| `--space-6` | 24 | Panel padding, sidebar gap |
| `--space-8` | 32 | Page horizontal margin (desktop) |
| `--space-10` | 40 | Large section gap |
| `--space-12` | 48 | Page top/bottom breathing room |
| `--space-16` | 64 | Hero sections |

### 4.2 Layout tokens
| Token | Value | Use |
| --- | --- | --- |
| `--sidebar-width` | 260px | Admin/Studio sidebar (desktop) |
| `--sidebar-collapsed` | 64px | Sidebar collapsed state |
| `--content-max-width` | 1280px | Main content area |
| `--form-max-width` | 640px | Single-column forms |
| `--player-max-width` | 480px | Mobile player frame |
| `--mobile-breakpoint` | 768px | Learner surfaces switch layout |
| `--tablet-breakpoint` | 1024px | Admin collapses sidebar |

### 4.3 Logical properties (RTL-safe)
Always use `margin-inline-start` / `padding-inline-end` etc. Never `margin-left` / `padding-right`. Tailwind logical utilities: `ms-4` (margin-start), `me-4` (margin-end), `ps-4`, `pe-4`.

---

## 5. Elevation & Shadows

| Token | Value | Use |
| --- | --- | --- |
| `--shadow-sm` | `0 1px 2px rgba(15,48,87,0.06)` | Inputs, badges |
| `--shadow-md` | `0 2px 8px rgba(15,48,87,0.08)` | Cards, popovers |
| `--shadow-lg` | `0 4px 16px rgba(15,48,87,0.10)` | Modals, elevated panels |
| `--shadow-gold-glow` | `0 0 12px rgba(229,169,60,0.25)` | Gold CTA hover, AI indicator pulse |

No glassmorphism. No `backdrop-filter: blur()`. Cards are opaque white/cream with clean shadows.

---

## 6. Border Radius

| Token | Value | Use |
| --- | --- | --- |
| `--radius-sm` | 6px | Inputs, badges, chips |
| `--radius-md` | 8px | Cards, dialogs |
| `--radius-lg` | 12px | Large cards, sidebar groups |
| `--radius-full` | 9999px | Avatars, circular buttons |

---

## 7. Component Styling Guide

### 7.1 Buttons
| Variant | Background | Text | Border | Hover | Use |
| --- | --- | --- | --- | --- | --- |
| Primary (gold) | `--color-primary` | `--color-text-primary` (navy) | none | `--color-primary-hover` + `--shadow-gold-glow` | Primary CTAs: Start, Assign, Publish |
| Secondary (teal) | transparent | `--color-secondary` | 1px `--color-secondary` | bg teal/10% + `--color-secondary-hover` text | Secondary actions: Cancel, Back |
| Ghost | transparent | `--color-text-secondary` | none | bg subtle + `--color-secondary-hover` text/icon | Toolbar actions, icon-only |
| Danger | `--color-danger` | `--color-text-inverse` | none | darkened | Delete, Revoke |
| Disabled | `--color-bg-disabled` | `--color-text-muted` | none | none | Gated/unavailable |

### 7.2 Cards
- Background: `--color-bg-elevated` (#FFF).
- Border: 1px `--color-border-subtle`.
- Shadow: `--shadow-md`.
- Radius: `--radius-md`.
- Padding: `--space-4` to `--space-6`.
- No blur, no gradient, no glow.

### 7.3 Inputs
- Background: `--color-bg-input` (#FFF).
- Border: 1px `--color-border-default`; focus: 2px `--color-border-focus` (teal) outline + optional `0 0 0 3px` `--color-primary-glow` (gold halo).
- Radius: `--radius-sm`.
- Height: 40px (desktop), 48px (mobile/learner).
- Label: above, `--text-label`.

### 7.4 Sidebar navigation
- Background: `--color-bg-sidebar`.
- Item default: `--color-text-secondary` icon + label.
- Item active: `--color-primary` (gold) 3px inline-start border + gold icon fill + `--color-text-primary` label.
- Item hover: bg `--color-bg-subtle`; icon + label shift to `--color-secondary-hover`.
- Separator: 1px `--color-border-subtle`.

### 7.5 Tables
- Header: `--color-bg-surface`, `--text-label`, `--color-text-secondary`.
- Row: `--color-bg-elevated`; alternate: `--color-bg-surface`.
- Hover: bg `--color-bg-subtle`; use `--color-text-primary` or `--color-secondary-hover` for any visible text on the hover background.
- Cell: `--text-body-sm`.
- Sticky header with `--shadow-sm` on scroll.

### 7.6 Badges & status chips
| Status | Background | Text | Border |
| --- | --- | --- | --- |
| Compliant / Passed / Completed | `--color-success-bg` | `--color-success` | none |
| Lapsing / Ongoing / Warning | `--color-warning-bg` | `--color-warning` (darkened to #B8862F for text contrast) | none |
| Lapsed / Failed / Expired | `--color-danger-bg` | `--color-danger` | none |
| Not Started / Unknown | `--color-unknown-bg` | `--color-unknown` | none |
| Info / Active | `--color-info-bg` | `--color-info` | none |

### 7.7 Toasts (Sonner)
- Success: teal left-border.
- Warning: gold left-border.
- Error: red left-border.
- Info: navy left-border.
- All on white background with `--shadow-lg`.

### 7.8 Charts (Recharts)
- Series colors: `--chart-1` through `--chart-6`.
- Background: transparent (inherits page bg).
- Grid lines: `--color-border-subtle`.
- Tooltip: white card + `--shadow-md`.
- Active/hover segment: gold stroke overlay.

### 7.9 Competency matrix
- Grid cells colored by `--matrix-*` tokens.
- Cell text: white on compliant/lapsed, `--color-text-primary` on lapsing/unknown.
- Row/column headers: `--color-text-secondary`, sticky.
- Cell hover: 2px gold outline.

### 7.10 Player (learner)
- Background: `--color-bg-elevated` (#FFF); no page gradient.
- Progress bar: `--color-primary` (gold) fill on `--color-bg-subtle` track.
- Quiz options: teal-outlined cards; selected = gold border + gold fill 10%.
- Advance button: gold primary when enabled, muted when gated.
- Narration controls: navy icon buttons; playing state = gold icon.

---

## 8. Iconography

- **Library:** Lucide React (carry-forward).
- **Size:** 20px default (nav, inline), 24px for toolbar, 16px for table actions.
- **Color:** `--color-text-secondary` (teal) default; `--color-primary` (gold) for active states only when paired with navy text or another accessible indicator; `--color-text-primary` (navy) for emphasis.
- **Stroke width:** 1.5px (Lucide default).
- **RTL:** icons that imply direction (arrows, chevrons) are mirrored via CSS `transform: scaleX(-1)` under `[dir="rtl"]`.

---

## 9. Background Pattern (admin only)

A very faint geometric/circuitry pattern using `--color-bg-subtle` (#E1E3DC) at ~5% opacity on the page background. **Visible only on desktop admin surfaces at full zoom.** Never in the learner app, player, or mobile views. Implemented as an SVG `background-image` on the page container — not animated, not interactive. If it competes with content for attention, remove it.

---

## 10. Responsive & Fluid Design Tokens

### 10.1 Breakpoints
```css
:root {
  --bp-mobile-max:  767px;
  --bp-tablet-min:  768px;
  --bp-tablet-max:  1024px;
  --bp-desktop-min: 1025px;
}
```

### 10.2 Fluid Typography (clamp-based, no overflow)
Body text on mobile must be ≥16px to prevent iOS auto-zoom on focus.

```css
:root {
  --text-display: clamp(1.5rem, 4vw, 2rem);       /* 24px → 32px */
  --text-h1:      clamp(1.25rem, 3vw, 1.5rem);     /* 20px → 24px */
  --text-h2:      clamp(1.125rem, 2.5vw, 1.25rem); /* 18px → 20px */
  --text-body:    clamp(0.9375rem, 2vw, 0.9375rem); /* 15px, floors at 15 */
}

@media (max-width: 767px) {
  :root { --text-body: 1rem; } /* 16px on phones — prevents iOS zoom */
}
```

### 10.3 Fluid Spacing
```css
:root {
  --page-padding: clamp(16px, 4vw, 32px);  /* tighter on phone, generous on desktop */
  --card-padding: clamp(12px, 3vw, 24px);
  --section-gap:  clamp(20px, 4vw, 40px);
}
```

### 10.4 Container Sizing (no fixed widths that overflow)
```css
/* Every content container */
.container {
  width: 100%;
  max-width: var(--content-max-width); /* 1280px */
  margin-inline: auto;
  padding-inline: var(--page-padding);
  box-sizing: border-box;
}

/* Tables: scroll inside container, never overflow page */
.table-container {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

/* Images/media: never exceed container */
img, video, canvas, svg {
  max-width: 100%;
  height: auto;
}
```

### 10.5 Touch Target Sizing
```css
@media (max-width: 767px) {
  .interactive { min-height: 48px; min-width: 48px; }
}
@media (min-width: 768px) and (max-width: 1024px) {
  .interactive { min-height: 44px; min-width: 44px; }
}
@media (min-width: 1025px) {
  .interactive { min-height: 36px; min-width: 36px; }
}
```

### 10.6 Input Sizing (per breakpoint)
```css
@media (max-width: 767px)  { :root { --input-height: 48px; } }
@media (min-width: 768px) and (max-width: 1024px) { :root { --input-height: 44px; } }
@media (min-width: 1025px) { :root { --input-height: 40px; } }
```

### 10.7 Zero-Overflow Rules (CRITICAL — enforced globally)
```css
html, body {
  overflow-x: hidden;   /* safety net only — fix the root cause if this catches */
  width: 100%;
}

* {
  box-sizing: border-box;
}

/* Prevent long text from breaking layout */
.text-breakable {
  overflow-wrap: break-word;
  word-break: break-word;
  hyphens: auto;
}

/* Modals never exceed viewport */
.modal {
  max-width: calc(100vw - 32px);
  max-height: calc(100dvh - 32px);
}

/* On mobile, modals become bottom sheets */
@media (max-width: 767px) {
  .modal {
    max-width: 100vw;
    width: 100vw;
    max-height: 85dvh;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    position: fixed;
    bottom: 0;
    left: 0;
  }
}
```

### 10.8 Responsive Component Patterns
| Component | Phone (≤767px) | Tablet (768–1024px) | Desktop (≥1025px) |
| --- | --- | --- | --- |
| Grid columns | 1 col | 2 col | 3–4 col |
| Sidebar | Hidden (bottom nav) | Drawer overlay | Persistent 260px |
| Tables | Card-list (each row = card) | Scrollable table in container | Full table |
| Filter bar | Accordion (collapsed) | Wrapping horizontal chips | Single-row horizontal |
| Modals | Bottom sheet (full width) | Centered, 90vw max | Centered, 560px max |
| Charts | Full-width, stacked | Full-width, stacked or 2-col landscape | 2-col grid |
| Editor | "Use desktop" message | 2-pane + bottom-sheet inspector | 3-pane |
| Player | Full-screen portrait | Full-screen both orientations | Centered 480px frame |

---

## 11. CSS Variables Summary (copy-paste ready)

```css
:root {
  /* Brand */
  --brand-navy: #0F3057;
  --brand-teal: #458296;
  --brand-cyan-mid: #2A6F80;
  --brand-gold: #E5A93C;
  --brand-glow: #F9E49B;
  --brand-charcoal: #1C2A39;

  /* Backgrounds */
  --bg-base: #F7F7F2;
  --bg-surface: #F4F5F0;
  --bg-subtle: #E1E3DC;
  --bg-white: #FFFFFF;

  /* Font families */
  --font-display: 'Sora', system-ui, sans-serif;
  --font-body: 'IBM Plex Sans', 'Helvetica Neue', Arial, sans-serif;
  --font-body-rtl: 'IBM Plex Sans Arabic', 'Noto Sans Arabic', sans-serif;
  --font-mono: 'IBM Plex Mono', 'Courier New', monospace;

  /* (semantic colors, spacing, shadows, radius — defined in sections 2–6 above) */
}

[dir="rtl"] {
  --font-body: var(--font-body-rtl);
}
```

---

## 12. Change vs. ProDriver Design System

| Token area | ProDriver | Euclid Pro |
| --- | --- | --- |
| Page bg | `#0a0a0a` (dark) | `#F7F7F2` (warm light) |
| Primary accent | teal + amber on dark | Navy text + teal secondary + gold CTA on light |
| Card | `.glass-card` w/ blur + glow | Opaque white + clean shadow |
| Fonts | System defaults | Sora (display) + IBM Plex Sans (body) + IBM Plex Sans Arabic (RTL) |
| Animation | Heavy Framer Motion, scan keyframes, emergency pulse | Subtle CSS transitions, no ambient motion |
| Global CSS | `user-globals.css` + `admin-globals.css` (dark vars) | Single token file; workspace-specific overrides via class, not separate CSS files |
| shadcn style | `new-york`, dark-adapted | `new-york`, restyled to light palette via token overrides |
