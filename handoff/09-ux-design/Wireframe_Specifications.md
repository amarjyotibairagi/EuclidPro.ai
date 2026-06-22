# Wireframe Specifications — Euclid Pro

> **Phase:** 9 — User Experience Design
> **Purpose:** Layout specifications for the canonical screens (from `../06-information-architecture/Information_Architecture.md` §4). Not pixel mockups — structural descriptions with enough detail for AI agents to generate production-quality layouts using the `Design_System.md` tokens.
> **Companions:** `UX_Guidelines.md`, `Design_System.md`, `Accessibility_Guidelines.md`.
> **Convention:** `[mobile]` = learner mobile-first; `[desktop]` = admin/studio desktop-first.

---

## 1. Shell Layouts

### 1.1 Admin / Studio / Manager Shell `[desktop]`
```
┌─────────────────────────────────────────────────────────────────────┐
│  Top Bar  [ Logo / Workspace Switcher ]  [ Search ]  [ 🔔 ] [ 👤 ] │
├──────────────┬──────────────────────────────────────────────────────┤
│              │                                                      │
│  Sidebar     │           Main Content Area                          │
│  (260px)     │           (max 1280px centered)                      │
│              │                                                      │
│  Nav items   │  ┌─ Page Header ──────────────────────────────────┐  │
│  w/ icons    │  │  Title (h1)  ·  Breadcrumb  ·  Action buttons  │  │
│              │  └────────────────────────────────────────────────┘  │
│  Active =    │                                                      │
│  gold border │  ┌─ Content ─────────────────────────────────────┐  │
│              │  │  (varies per screen — see below)               │  │
│              │  └────────────────────────────────────────────────┘  │
│              │                                                      │
├──────────────┴──────────────────────────────────────────────────────┤
│  (sidebar collapses to 64px icon-only at ≤1024px)                   │
└─────────────────────────────────────────────────────────────────────┘
```

### 1.2 Learner Shell `[mobile]`
```
┌──────────────────────────┐
│  Top Bar  [← Back] [🌐] │
├──────────────────────────┤
│                          │
│     Content Area         │
│     (full width,         │
│      padded 16px)        │
│                          │
│                          │
│                          │
├──────────────────────────┤
│  Bottom Nav              │
│  [ Dashboard | Certs |   │
│    Profile ]             │
└──────────────────────────┘
```

### 1.3 Player Shell `[mobile, full-screen]`
```
┌──────────────────────────┐
│  Thin bar: progress %    │
│  [🌐 lang] [✕ exit]     │
├──────────────────────────┤
│                          │
│  Slide Content           │
│  (centered, max 480px)   │
│                          │
│  Narration controls      │
│  ▶ ●━━━━━━━━━━ 🔊       │
│                          │
├──────────────────────────┤
│  [ ← Prev ]   [ Next →] │
│  (Next gold when ready)  │
└──────────────────────────┘
```

---

## 2. Key Screen Wireframes

### AD-01 Admin Dashboard `[desktop]`
```
Page Header: "Dashboard"  ·  Company filter (chip-select)

Row 1 — KPI Cards (4 across):
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│ Workforce│ │Completion│ │ Pending  │ │ Active   │
│   342    │ │   78%    │ │   28     │ │   14     │
│ navy txt │ │gold value│ │ teal val │ │ teal val │
└──────────┘ └──────────┘ └──────────┘ └──────────┘

Row 2 — Charts (2-col):
┌────────────────────┐ ┌────────────────────┐
│ Training Status    │ │ Test Status        │
│ (pie, navy/teal/   │ │ (pie, same palette)│
│  gold segments)    │ │                    │
└────────────────────┘ └────────────────────┘

Row 3 — Charts (2-col):
┌────────────────────┐ ┌────────────────────┐
│ Monthly Trend      │ │ Risk / Coverage    │
│ (line, navy/gold)  │ │ (bar/heatmap)      │
└────────────────────┘ └────────────────────┘

Row 4 — Recent Activity (table, REAL data — no mock):
┌─────────────────────────────────────────────────┐
│ Time  · Actor · Action · Target · Status badge  │
│ (striped rows, paginated)                       │
└─────────────────────────────────────────────────┘
```

### AD-02 Users List `[desktop]`
```
Page Header: "Users"  ·  [+ Add User] [📥 Import CSV]

Filter bar: [ Active ▾ ] [ Team ▾ ] [ Designation ▾ ] [ Search 🔍 ] [ Clear ]

Table:
│ Name │ Employee ID │ Team │ Designation │ Depot │ Status │ Actions │
│ ...  │ ...         │ ...  │ ...         │ ...   │ badge  │ [👁 📝] │

Pagination: cursor-based  ·  [Export CSV]
```

### AD-13 Competency / Training Matrix `[desktop]`
```
Page Header: "Competency Matrix"  ·  Filters: [ Team ▾ ] [ Designation ▾ ] [ Competency ▾ ]

Grid:
             │ Comp A │ Comp B │ Comp C │ Comp D │ ...
─────────────┼────────┼────────┼────────┼────────┤
 User 1      │  🟢   │  🟡   │  🔴   │  ⚪   │
 User 2      │  🟢   │  🟢   │  🟡   │  🟢   │
 User 3      │  🔴   │  🟢   │  🟢   │  🔴   │

🟢 = compliant (green bg)   🟡 = lapsing (gold bg)
🔴 = lapsed (red bg)        ⚪ = unknown (gray bg)

Click cell → popover: cert details, expiry, re-assign CTA
Sticky row/column headers. Horizontal scroll for many competencies.
```

### ST-01 Module Editor `[desktop]`
```
┌─────────────────────────────────────────────────────────────────────┐
│  Editor Top Bar: Module title · [Training / Assessment toggle]      │
│  [💾 Save] [👁 Preview] [🌐 Translations] [🔊 Narration] [🚀 Pub] │
├───────────┬─────────────────────────────────┬───────────────────────┤
│           │                                 │                       │
│  Slide    │     Slide Canvas                │   Element Inspector   │
│  List     │     (central, ~600px)           │   (right, ~300px)     │
│  (left,   │                                 │                       │
│  ~200px)  │   ┌─ Element ──────────────┐    │   Type: [Text ▾]      │
│           │   │  (rendered preview)    │    │   Content: [___]      │
│  [+ Add]  │   └────────────────────────┘    │   Style: [___]        │
│           │                                 │   Quiz opts: [___]    │
│  Drag to  │   ┌─ Element ──────────────┐    │                       │
│  reorder  │   │  (quiz / interaction)  │    │   [ Delete element ]  │
│           │   └────────────────────────┘    │                       │
│           │                                 │                       │
├───────────┴─────────────────────────────────┴───────────────────────┤
│  (Floating: Mobile Simulator pane, toggleable, phone-shaped frame)  │
└─────────────────────────────────────────────────────────────────────┘
```

### AD-08 New / Bulk Assignment `[desktop]`
```
Page Header: "New Assignment"

Step 1 — Select Users:
Filter bar: [ Search ] [ Team ▾ ] [ Designation ▾ ] [ Depot ▾ ] [ Work-Zone ▾ ]
Checkbox table of users  ·  "X selected" badge

Step 2 — Select Modules:
Checkbox card grid of published modules (thumbnail + title)

Step 3 — Due Date:
Radio chips: [ +7 days ] [ +14 days ] [ +30 days ] [ Custom 📅 ] [ No due date ]

Bottom sticky bar:
[ Cancel ]                                    [ Assign (gold CTA) ]
```

### LN-03 Learner Dashboard `[mobile]`
```
┌──────────────────────────┐
│  "Hello, Ahmad"          │
│  Tabs: [ Pending | Done ]│
├──────────────────────────┤
│                          │
│  ┌──────────────────┐    │
│  │ 🖼 Module thumb  │    │
│  │ Module Title     │    │
│  │ Due: 12 Jun      │    │
│  │ [🎓 Training]    │    │
│  │ [🔒 Test] muted  │    │
│  └──────────────────┘    │
│                          │
│  ┌──────────────────┐    │
│  │ 🖼 Module thumb  │    │
│  │ Module Title     │    │
│  │ [▶ Continue]gold │    │
│  └──────────────────┘    │
│                          │
│  (pull to refresh)       │
└──────────────────────────┘
```

### LN-06 My Certificates `[mobile]`
```
┌──────────────────────────┐
│  "My Certificates"       │
├──────────────────────────┤
│  ┌──────────────────┐    │
│  │ ──teal top border│    │
│  │ Cert: Fire Safety│    │
│  │ Valid until: 2027 │    │
│  │ Status: VALID 🟢 │    │
│  └──────────────────┘    │
│                          │
│  ┌──────────────────┐    │
│  │ ──amber top      │    │
│  │ Cert: Defensive  │    │
│  │ Expires in 14d   │    │
│  │ Status: EXPIRING │    │
│  └──────────────────┘    │
│                          │
│  ┌──────────────────┐    │
│  │ ──red top        │    │
│  │ Cert: Hazmat     │    │
│  │ Expired 3 Mar    │    │
│  │ Status: EXPIRED  │    │
│  └──────────────────┘    │
└──────────────────────────┘
```

### PC-03 Compliance Provisioning Wizard (Platform Console) `[desktop]`
```
Stepper: [ 1. Competencies ] → [ 2. Rules ] → [ 3. Mappings ] → [ 4. Review ] → [ 5. Commit ]

Step 1: Competencies
┌─────────────────────────────────────────────┐
│ + Add Competency                            │
│ Code: [___]  Name: [___]  Description: [___]│
│ Levels (optional): [ Novice / Competent / …]│
│                                             │
│ List of defined competencies (editable)     │
└─────────────────────────────────────────────┘
[← Back]                           [Next → (gold)]

Step 4: Review
Summary of all competencies, rules, mappings in a read-only tree.
Warnings for unmapped competencies.

Step 5: Commit
Notes field → [Commit Version 1 (gold CTA)]
```

---

## 3. Responsive Behavior

### 3.1 Breakpoints (canonical)
| Token | Width | Target device | Primary users |
| --- | --- | --- | --- |
| `--bp-mobile` | ≤767px | Phones (portrait) | Learners (primary), any role on phone |
| `--bp-tablet` | 768–1024px | Tablets (portrait + landscape), small laptops | Tenant Admins on tablets, Managers, Authors on iPad |
| `--bp-desktop` | ≥1025px | Laptops and desktops | All admin roles, studio |

### 3.2 Tablet Admin Shell (768–1024px)
Tenant Admins **will** use tablets to access the admin dashboard. The layout must be fully usable without horizontal scroll or overflow.

```
┌─────────────────────────────────────────────────┐
│  Top Bar  [☰ menu] [Logo] [Search] [🔔] [👤]   │
├─────────────────────────────────────────────────┤
│                                                 │
│  Main Content Area (full width, padded 24px)    │
│                                                 │
│  ┌─ Page Header ─────────────────────────────┐  │
│  │  Title (h1)  ·  Action buttons            │  │
│  └───────────────────────────────────────────┘  │
│                                                 │
│  ┌─ Content ─────────────────────────────────┐  │
│  │  (adapts per screen — see §3.5)           │  │
│  └───────────────────────────────────────────┘  │
│                                                 │
├─────────────────────────────────────────────────┤
│  (☰ opens sidebar as overlay/drawer, not push)  │
└─────────────────────────────────────────────────┘
```

- Sidebar becomes a **slide-over drawer** triggered by hamburger icon; it overlays content and closes on outside tap.
- Content area uses **full viewport width** minus padding.
- KPI cards reflow from 4-across to **2×2 grid**.
- Charts reflow from 2-col to **stacked (1-col)**.
- Tables remain horizontal-scrollable **within their bounded container** — never overflow the page.

### 3.3 Zero-Overflow Mandate (CRITICAL)

**No page-level horizontal overflow is permitted at any breakpoint.** This is a hard rule, not a guideline.

Enforcement at every level:
1. **`<html>` and `<body>`:** `overflow-x: hidden` as a safety net, but this must not mask real overflow — it is a last resort, not a design strategy.
2. **All images and media:** `max-width: 100%; height: auto;` — no fixed-width images that exceed their container.
3. **All tables:** wrapped in a container with `overflow-x: auto; max-width: 100%;` — the **table scrolls inside its container**, the page never scrolls.
4. **All text:** `overflow-wrap: break-word; word-break: break-word;` on long-content containers (audit log metadata, certificate numbers, employee IDs).
5. **All modals/dialogs:** `max-width: calc(100vw - 32px); max-height: calc(100dvh - 32px);` — always inset from viewport edges.
6. **All fixed-width elements:** replaced with fluid equivalents (`width: 100%`, `max-width: Xpx`) — never bare `width: 600px`.
7. **Module editor on tablet:** collapses from 3-pane to 2-pane (slide list + canvas; inspector slides in as a bottom sheet or overlay).
8. **Competency matrix on tablet:** horizontally scrollable inside its bounded container; row headers remain sticky; page does not scroll horizontally.

**CI check:** include a viewport-overflow lint (Playwright test at each breakpoint that asserts `document.body.scrollWidth <= window.innerWidth`).

### 3.4 Per-Breakpoint Behavior (expanded)

| Component | Mobile (≤767px) | Tablet (768–1024px) | Desktop (≥1025px) |
| --- | --- | --- | --- |
| **Navigation** | Bottom tab bar (3–4 tabs) | Hamburger → drawer overlay | Persistent sidebar (260px) |
| **Sidebar** | Hidden | Drawer overlay on demand | Visible, collapsible to 64px icons |
| **KPI cards** | Stacked 1-col, full width | 2×2 grid | 4-across row |
| **Charts** | Stacked 1-col, full width | Stacked 1-col or 2-col if landscape | 2-col grid |
| **Tables** | Card-list view (each row = a card) | Standard table in scrollable container | Standard table, full width |
| **Filter bar** | Collapsible accordion (tap to expand) | Horizontal, wrapping chips | Horizontal single row |
| **Forms** | Full width, single column | Single column, centered (max 640px) | Single column, centered (max 640px) |
| **Module editor** | Not available (show "use desktop" message) | 2-pane (slides + canvas); inspector = bottom sheet | 3-pane (slides + canvas + inspector) |
| **Player** | Full screen, portrait optimized | Full screen, works in both orientations | Centered (max 480px player frame) |
| **Competency matrix** | Swipeable card per user (competencies as list) | Scrollable grid in container | Full grid, horizontal scroll if needed |
| **Modals/dialogs** | Full-screen bottom sheet | Centered, max-width 90vw | Centered, max-width 560px |
| **Toasts** | Full-width, top of screen | Top-right, max-width 400px | Top-right, max-width 400px |
| **Inputs** | Height 48px, touch-friendly | Height 44px | Height 40px |
| **Touch targets** | Min 48×48px | Min 44×44px | Min 36×36px (mouse-primary) |
| **Background patterns** | None | None | Faint geometric (admin only) |
| **Font sizes** | Body: 16px (prevents iOS zoom) | Body: 15px | Body: 15px |

### 3.5 Key Screen Adaptations (tablet-specific)

**Admin Dashboard on tablet:**
- KPI cards: 2×2 grid.
- Charts: stacked vertically with full-width, scrollable.
- Recent activity: horizontal-scrollable table inside container, or collapsed to card-list in portrait.

**Users list on tablet:**
- Filter bar: wraps to 2 rows if needed.
- Table: horizontally scrollable inside container; or switches to card-list in portrait orientation.
- Action buttons: icon-only (tooltip on long-press) to save horizontal space.

**Competency matrix on tablet:**
- The grid is inside a `overflow-x: auto` container with `scroll-snap-type: x mandatory` for smooth snapping.
- Row headers (user names) are sticky on the left.
- Column headers (competencies) scroll with content.
- Each cell is at least 44×44px.

**Assignment wizard on tablet:**
- Steps stack vertically; the user selection table scrolls inside its container.
- The sticky bottom action bar remains.

**Learner dashboard on phone:**
- Module cards are full-width, stacked.
- Pull-to-refresh.
- Test button shows lock icon and disabled state until training complete; tap shows a tooltip "Complete training first."

**Player on phone:**
- Full-screen, no browser chrome (uses `viewport-fit: cover` with safe area insets for notched devices).
- Narration controls: large touch targets (48px buttons).
- Quiz options: full-width cards, min height 48px, generous spacing.
- Sequence-sorter: drag handles are 48×48px; drag area uses `touch-action: none` to prevent scroll interference.

### 3.6 Orientation Handling

- **Phone:** portrait-primary; landscape supported but not optimized (player works in both).
- **Tablet admin:** both orientations supported and tested. Portrait = stacked layouts. Landscape = 2-col where possible.
- No forced orientation lock (users choose).
- CSS: use `@media (orientation: portrait)` and `@media (orientation: landscape)` for tablet layout switches where needed.

### 3.7 Safe Area Insets (notched devices)

```css
:root {
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --safe-left: env(safe-area-inset-left, 0px);
  --safe-right: env(safe-area-inset-right, 0px);
}

/* Apply to fixed bars */
.top-bar { padding-top: calc(var(--space-3) + var(--safe-top)); }
.bottom-nav { padding-bottom: calc(var(--space-3) + var(--safe-bottom)); }
.player-controls { padding-bottom: calc(var(--space-4) + var(--safe-bottom)); }
```

---

## 4. Notes for AI Agents

- Use the `Design_System.md` tokens directly; never hardcode hex values or fixed pixel widths.
- Every interactive element needs `aria-label` or visible label (see `Accessibility_Guidelines.md`).
- RTL layouts flip inline direction only; keep `[dir="rtl"]` on `<html>`, use logical properties.
- Tables paginate server-side (cursor); never load all rows.
- The module editor canvas should use the shared typed content schema for rendering; preview and player render the same schema.
- **CRITICAL: No horizontal overflow at any breakpoint.** Test every component at 375px (phone), 768px (tablet portrait), 1024px (tablet landscape), and 1440px (desktop). Use the Playwright viewport-overflow assertion described in §3.3.
- **Tables on mobile (≤767px) render as card-lists**, not horizontal-scrolling tables — each row becomes a stacked card.
- **Tables on tablet (768–1024px) are wrapped in `overflow-x: auto` containers** — the table scrolls inside its container, never the page.
- **All images and media use `max-width: 100%; height: auto;`** — no fixed dimensions that exceed the container.
- **Modals on mobile are full-width bottom sheets** (`max-width: 100vw; position: fixed; bottom: 0;`), not centered popups.
- **Input heights scale per breakpoint:** 48px mobile, 44px tablet, 40px desktop. Never smaller.
- Always use `box-sizing: border-box` globally. Never rely on content-box sizing.
