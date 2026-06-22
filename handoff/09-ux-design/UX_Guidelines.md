# UX Guidelines — Euclid Pro

> **Phase:** 9 — User Experience Design
> **Visual direction:** Deep Technical Trust & Innovation — light corporate palette with deep navy/teal + luminous gold/amber AI accents on an off-white/cream surface. A clean departure from ProDriver's dark cyberpunk glassmorphism.
> **Companions:** `Design_System.md` (tokens, components), `Wireframe_Specifications.md` (screen layouts), `Accessibility_Guidelines.md`.
> **Guiding word from stakeholder:** "natural."

---

## 1. Experience Principles

### 1.1 Natural, not theatrical
ProDriver leaned on glow effects, glassmorphism, and dark backgrounds. Euclid Pro should feel like a **well-lit, well-organized workspace** — warm and confident, not dramatic. The interface should disappear behind the content: training material, compliance status, and workforce coverage are the stars, not the UI chrome.

### 1.2 Trust at first glance
Deep navy (#0F3057) and teal (#458296) convey competence and institutional reliability. Every pixel should reinforce that the platform is trustworthy, enterprise-ready, and worthy of handling compliance evidence. No flashy gradients, no neon, no decorative noise.

### 1.3 Gold signals intelligence
Electric Gold (#E5A93C) is reserved for moments of **active intelligence and action**: primary CTAs, AI-generated content indicators, compliance status signals, active navigation states, and progress markers. It is an accent, never a page or large-section background. Overusing it dilutes the signal.

### 1.4 Mobile-first for learners, tablet-ready for admins
The Learner App is designed for **phones held in portrait, one thumb** — this is the primary delivery device for frontline training. Every learner screen must work flawlessly on a 375px viewport with no horizontal overflow, no text clipping, and touch targets ≥48px. Admin workspaces are designed for desktop but **must be fully usable on tablets** (768–1024px) — Tenant Admins will access dashboards, user lists, assignment views, and the competency matrix from iPads and similar devices. The module editor is the only screen that falls back to a "use desktop" prompt on phones; on tablets it adapts to a 2-pane layout. **No page in any workspace may produce horizontal overflow at any viewport width.** This is a hard enforcement rule detailed in `Design_System.md §10` and `Wireframe_Specifications.md §3`.

### 1.5 Shallow paths for frontline
A learner reaches "start training" in ≤2 taps from login. The language gateway and dashboard minimize reading. Module cards show the one thing the user needs: what to do next.

### 1.6 RTL is native, not an afterthought
Arabic, Urdu, and Pashto users see mirrored layouts, correct text alignment, and RTL-aware iconography. Layout tokens are logical (inline-start/inline-end), not physical (left/right).

### 1.7 Information density matches the role
Learners see large targets, generous spacing, and minimal text. Admins see denser tables, filters, and data — but still with clear hierarchy and breathing room. The competency matrix is the densest view and gets its own layout treatment.

---

## 2. Visual Direction Summary

| Attribute | ProDriver (drop) | Euclid Pro (adopt) |
| --- | --- | --- |
| Background | Dark (#0a0a0a), high-contrast | Light cream (#F7F7F2 → #F4F5F0), subtle warm gray geometry |
| Cards | Glassmorphism, blur, glow | Clean elevated surfaces with soft shadows |
| Accent | Teal + amber on dark | Navy text with accessible teal support; gold/amber reserved for active/AI moments |
| Typography | System/generic on dark | Display: Sora (warm geometric) · Body: IBM Plex Sans (humanist, multilingual) |
| Icons | Lucide on dark | Lucide in navy/teal on light; gold for active states |
| Charts | Recharts neon palette | Recharts tuned to the blue/teal/gold palette |
| Animations | Framer Motion heavy (slide-up, decorative motion) | Subtle, purposeful: page transitions, hover feedback, progress indicators. No decorative ambient animation. |
| Background patterns | Grid SVG, animated scan lines | Very faint warm-gray (#E1E3DC) geometric/circuitry lines — visible only at full zoom on desktop. Never in the learner app. |

## 3. Interaction Patterns

### 3.1 Navigation
- **Workspace switcher** (top-left or sidebar header): shows the current workspace; users with multiple role grants see a compact switcher.
- **Sidebar navigation** (admin/studio/manager): collapsible, with icon+label; default labels use accessible teal; active state uses gold left-border + gold icon fill, navy text.
- **Learner bottom nav** (mobile): 3–4 tabs max (Dashboard, Certificates, Profile); no sidebar.

### 3.2 Lists & tables
- **Tables** (admin): striped rows (alternate off-white variants), sticky header, sortable columns, cursor-based pagination.
- **Card lists** (learner dashboard): module cards with thumbnail, title, status badge, and a single primary action button.

### 3.3 Filters
- **Filter bar** above tables: horizontal chip-select for team/designation/depot/status; clear-all button; filters persist in URL params.
- Never more than one level of filter nesting.

### 3.4 Forms & editors
- **Forms** follow a single-column layout (max-width ~640px) with clear labels, validation on blur, and a sticky primary action at bottom.
- **Module editor** is a two-pane layout: slide list (left) + element editor (right), with the mobile simulator as a third optional pane.

### 3.5 Feedback & state
- **Toasts** (via Sonner): success = teal, warning = amber, error = red, info = navy.
- **Loading** states use the gold accent as a spinner/progress bar — the only place gold animates.
- **Empty states** include a relevant illustration (line-art, navy/teal) and a clear CTA.

### 3.6 Dialogs & confirmations
- **Non-destructive** actions use inline expansion or drawers.
- **Destructive** actions (delete, revoke, archive) use a centered dialog with a red warning and a confirmation input (type the entity name).
- **Publish** uses the existing password-verification dialog (BR-MOD-5).

### 3.7 Player (learner)
- Full-screen, no chrome except a minimal top bar (progress, language selector, exit).
- Background: clean white/cream — content is king.
- Narration controls: play/pause, language switch; audio progress integrated into slide progress.
- Quiz/interaction elements: teal-outlined interactive areas; gold fill on selection/completion.
- Advance button: disabled (navy-muted) until gate conditions met; enabled state is solid gold with navy text.

---

## 4. Workspace-Specific UX Notes

### 4.1 Platform Console (PA)
- Dense data surface; tenant list is a table.
- Compliance provisioning is a stepped wizard: define competencies → define rules → define mappings → review → commit.

### 4.2 Admin Workspace (TA)
- Dashboard: KPI cards (navy text, gold metric accent), status charts (teal/navy palette), recent activity (real data, not mock).
- Competency matrix: a heatmap/grid with green (compliant), amber (lapsing), red (lapsed), gray (unknown).
- Reports: charts in the blue/teal/gold palette; PDF/CSV export buttons in the top-right toolbar, not buried in menus.
- **Tablet behavior:** sidebar becomes a hamburger-triggered drawer overlay; KPI cards reflow to 2×2; charts stack to single column; tables scroll horizontally inside their container (the page never scrolls horizontally); all touch targets ≥44px. Filter bars wrap to multiple rows as needed rather than clipping.

### 4.3 Authoring Studio (Author)
- The editor is the most complex screen. Use a persistent left sidebar for slides, a central canvas for the active slide, and a right inspector panel for element properties.
- The mobile simulator preview floats as a phone-shaped frame.
- Translation/narration panels slide in from the right on demand.

### 4.4 Manager View (Assessor/Manager)
- Simplified version of Admin: scoped dashboard + matrix + assignments. Same components, fewer menu items.

### 4.5 Learner App (mobile-first)
- Language gateway: full-screen, large language buttons (min 48×48px tap targets), no sidebar.
- Dashboard: two tabs (Pending / Completed); each is a scrollable card list; pull-to-refresh.
- Module card: thumbnail + title + status badge + gold "Start" or "Continue" button. Test button gated visually (muted, with lock icon, until training complete).
- Certificate view: card per certificate with status (valid/expiring/expired), color-coded top-border (teal/amber/red).
- **Phone-critical rules:** body text ≥16px (prevents iOS auto-zoom); all interactive elements ≥48×48px; no horizontal scroll anywhere; safe-area insets respected for notched devices; modals render as bottom sheets, not centered popups.

---

## 5. Motion & Animation Guidelines

| Context | Approach |
| --- | --- |
| Page/route transitions | Subtle fade (150ms) or slide-in (200ms) via CSS. No heavy Framer Motion orchestrations. |
| Hover on interactive elements | Scale(1.02) + shadow elevation; 150ms ease-out. |
| Toasts | Slide-in from top-right; auto-dismiss 4s for success, persist for errors. |
| Loading | Gold spinner or thin gold progress bar at top of viewport. |
| Player slide transitions | Cross-fade (200ms) between slides; quiz elements animate in with a staggered fade-up. |
| Charts | Recharts default transitions are sufficient; no custom spring physics. |
| Decorative ambient motion | **None.** No scan-line animations, no floating particles, no pulse effects. |

---

## 6. Change vs. ProDriver Visual System

ProDriver's dark, high-contrast, glassmorphism-heavy aesthetic is dropped entirely. Euclid Pro adopts a light, warm, professional visual system built around the stakeholder's provided palette. The shadcn/Radix component primitives are retained but restyled with the new tokens. Lucide icons are kept. Recharts is kept but repalettized. Framer Motion usage is reduced to purposeful, subtle transitions.
