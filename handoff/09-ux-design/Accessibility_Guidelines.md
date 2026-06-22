# Accessibility Guidelines — Euclid Pro

> **Phase:** 9 — User Experience Design
> **Target conformance:** WCAG 2.2 Level AA (minimum). Level AAA for critical learner paths (player, certificates, dashboard). This is the default pending confirmation via OR-8.
> **Companions:** `Design_System.md`, `UX_Guidelines.md`, `Wireframe_Specifications.md`.

---

## 1. Principles (POUR)

1. **Perceivable** — all content available through multiple senses; no information conveyed by color alone.
2. **Operable** — fully keyboard-navigable; sufficient time; no seizure-inducing content.
3. **Understandable** — readable, predictable, forgiving of errors.
4. **Robust** — semantic HTML; ARIA where needed; works across assistive technologies.

## 2. Color Contrast

### 2.1 Palette verification
| Pair | Foreground | Background | Ratio | Pass |
| --- | --- | --- | --- | --- |
| Primary text on page | `#0F3057` on `#F7F7F2` | — | ~12.36:1 | AAA ✓ |
| Secondary text on page | `#458296` on `#F7F7F2` | — | ~4.00:1 | ⚠ Fails AA for normal text |
| Secondary text fix | `#2A6F80` on `#F7F7F2` | — | ~5.30:1 | AA ✓ |
| Muted text on page | `#6B7F8C` on `#F7F7F2` | — | ~3.88:1 | ⚠ Fails AA for normal text |
| Muted text fix | `#586D7B` on `#F7F7F2` | — | ~5.03:1 | AA ✓ |
| Gold CTA text (white on gold) | `#FFFFFF` on `#E5A93C` | — | ~2.08:1 | ✗ Fail |
| Gold CTA (fix) | `#0F3057` on `#E5A93C` | — | ~6.37:1 | AA ✓ |

**Critical fix:** The gold primary button must use **navy text** (`#0F3057`) instead of white. White-on-gold fails AA even for large text. Do not discard the canonical brand teal (`#458296`): keep it for the logo/"pro" wordmark, iconography, borders, charts, accents, and large display/support text. For normal-size text, links, nav labels, and secondary button labels on light backgrounds, use the accessible teal `#2A6F80`; use `#586D7B` for muted body text.

**Rule:** always test new pairings against WCAG before shipping. Include contrast checks in CI via automated tools (axe-core, Lighthouse).

**Subtle background rule:** `#2A6F80` is AA on cream, surface, and white, but not on `--color-bg-subtle` (`#E1E3DC`). When text appears on the subtle hover/stripe background, use navy (`#0F3057`) or `--color-secondary-hover` (`#235D6D`).

### 2.2 Status colors
Status must never be conveyed by color alone. Every status badge includes:
- A text label ("Compliant", "Lapsed", etc.), AND
- An icon or shape (✓ for pass, ✕ for fail, ⚠ for warning, — for unknown).

The competency matrix uses colored cells **plus** icon overlays (✓/⚠/✕/—) and a hover/focus popover with full text.

## 3. Keyboard Navigation

- All interactive elements reachable via Tab / Shift+Tab in logical document order.
- Focus indicator: 2px solid accessible teal/navy (`--color-border-focus` or `--color-text-primary`) with 2px offset. `--color-primary-glow` (#F9E49B) may be added as a supplemental halo, but it must never be the only visible focus indicator on light backgrounds.
- Skip-to-main-content link at the top of every page.
- Sidebar and bottom nav navigable with arrow keys.
- Tables: focusable rows; Enter opens detail; Escape returns.
- Module editor: slide list, canvas, and inspector are landmark regions with keyboard shortcuts (Ctrl+1/2/3 or Cmd).
- Player: keyboard shortcuts for play/pause (Space), next slide (→), previous (←), language switch (L).
- Dialogs trap focus; Escape closes.

## 4. Screen Reader Support

- Semantic HTML: `<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`, `<section>` with labels.
- Headings: strict hierarchy (h1 → h2 → h3); one `<h1>` per page.
- Tables: `<th scope="col|row">` headers; complex tables (matrix) use `aria-describedby` on cells.
- Images: meaningful `alt` text; decorative images use `alt=""` and `aria-hidden="true"`.
- Icons: icon-only buttons have `aria-label`; inline icons are `aria-hidden`.
- Live regions: toast notifications use `aria-live="polite"`; error messages use `aria-live="assertive"`.
- Progress: player progress bar has `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, and a text label.
- Forms: every input has a visible `<label>` linked by `for`/`id`; validation errors linked via `aria-describedby`.

## 5. RTL and Multilingual

### 5.1 Layout direction
- Set `dir="rtl"` and `lang="ar"` (or `ur`, `ps`) on `<html>` when RTL language is active.
- All CSS uses **logical properties** (`margin-inline-start`, `padding-inline-end`); never `left`/`right`. Tailwind logical utilities: `ms-*`, `me-*`, `ps-*`, `pe-*`.
- Flex containers: `flex-direction: row` naturally reverses in RTL; no overrides needed.
- Scrollbar position follows content direction.

### 5.2 Icon mirroring
Icons implying direction (arrows, chevrons, "reply", "forward") are mirrored via `[dir="rtl"] .icon-directional { transform: scaleX(-1); }`. Non-directional icons (checkmark, trash, settings) are NOT mirrored.

### 5.3 Font
RTL activates `--font-body-rtl` (`IBM Plex Sans Arabic`) globally; headings remain in Sora (which does not have Arabic glyphs — so RTL headings fall back to IBM Plex Sans Arabic). If Sora does not support the active script, the fallback chain applies.

### 5.4 Content RTL
Module content rendered in the player applies `dir` per the learner's selected language. Mixed-direction content (e.g., English brand names inside Arabic text) uses `<bdi>` or `dir="auto"` per element.

### 5.5 Number and date formatting
Use `Intl.NumberFormat` and `Intl.DateTimeFormat` with the active locale. Arabic-Indic numerals (`٠١٢٣٤٥٦٧٨٩`) are used when the locale is `ar` and the browser/OS supports them. Always test with real Arabic content.

## 6. Mobile & Touch

- Tap targets: minimum 44×44px (WCAG), 48×48px preferred for learner surfaces.
- No hover-only interactions on mobile; all hover reveals have a tap equivalent (long-press or explicit button).
- Text zoom: layouts must not break at 200% text zoom (AA requirement).
- Orientation: support both portrait and landscape; the player works best in portrait but does not lock orientation.

## 7. Motion & Seizure Safety

- All animations are subtle and ≤300ms (see `UX_Guidelines.md §5`).
- Respect `prefers-reduced-motion`: disable all non-essential animation (page transitions, chart transitions, hover effects). Progress bars and loading spinners remain but without bounce/overshoot.
- No strobing, flashing, or rapid color changes anywhere.

## 8. Forms & Error Handling

- Inline validation on blur; error message appears below the input with a red icon and text.
- Error summary at the top of the form on submit, with links to each error field.
- `aria-invalid="true"` on invalid inputs; `aria-describedby` linking to the error message.
- Required fields marked with a red asterisk **and** "(required)" text (not asterisk alone).
- Password fields have a show/hide toggle with `aria-label`.

## 9. Media Accessibility (player content)

- **Audio narration** in the player has a visible play/pause control with `aria-label`.
- **Video elements** should include captions/subtitles (WebVTT). If captions are unavailable, the slide's text content serves as an alternative.
- **Image elements** should include alt text set by the author in the editor (enforce with a readiness warning if alt text is missing).
- **Interactive elements** (quiz, sequence-sorter, split-second) have text instructions and keyboard operability; drag-and-drop has a keyboard alternative (arrow keys + Enter to pick/place).

## 10. Testing Strategy

| Method | Tool | When |
| --- | --- | --- |
| Automated scan | axe-core (via Playwright or CI plugin) | Every PR |
| Lighthouse | Chrome DevTools / CI | Weekly + pre-release |
| Manual keyboard | QA tester | Sprint review |
| Screen reader | VoiceOver (macOS/iOS), NVDA (Windows), TalkBack (Android) | Monthly + new feature |
| RTL manual | Arabic locale on device | Every sprint that touches layout |
| Color contrast | Stark / Colour Contrast Analyser | New component or palette change |
| Zoom (200%) | Browser zoom | Pre-release |

## 11. Developer Checklist (per component)

- [ ] Semantic element chosen (no `<div>` soup).
- [ ] Heading hierarchy correct (no skipped levels).
- [ ] Visible label or `aria-label` on every interactive element.
- [ ] Focus ring visible and high-contrast.
- [ ] Keyboard reachable and operable (Tab, Enter, Escape, arrows where expected).
- [ ] Color is not the sole conveyor of meaning.
- [ ] Contrast ratio verified (body ≥4.5:1, large ≥3:1).
- [ ] `prefers-reduced-motion` respected.
- [ ] Logical CSS properties used (no physical `left`/`right`).
- [ ] Tested at 200% text zoom without overflow.
- [ ] axe-core scan passes with zero violations.
