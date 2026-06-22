# Testing Strategy — Euclid Pro

> **Purpose:** What to test, how, and when. AI agents generating code should include tests per these rules.

## 1. Test Pyramid

| Layer | Tool | What | Coverage target |
| --- | --- | --- | --- |
| **Unit** | Vitest (or Jest) | Service logic, repository queries (mocked DB), utility functions, credit calculations, compliance evaluation rules | High — every service method |
| **Integration** | Vitest + test DB | Service → repository → PostgreSQL round-trip; tenant isolation; constraint enforcement (pass_marks ≤ total_marks, unique indexes, immutability triggers) | Key paths per service |
| **API / contract** | Supertest or Playwright API | API operations match `../08-application-architecture/api_catalog.json` contracts; auth/RBAC enforcement; error shapes | All 118 operations |
| **Component** | React Testing Library | Component rendering, interactions, accessibility (axe-core), responsive behavior | All interactive components |
| **E2E** | Playwright | Critical user journeys (login → assign → complete → cert issued → lapse → auto-reassign); mobile viewport; RTL | 5–10 critical paths |
| **Visual / overflow** | Playwright screenshots | Zero horizontal overflow at 375px, 768px, 1024px, 1440px; RTL layout | Every page |

## 2. Mandatory Per-PR Checks

- [ ] Unit + integration tests pass.
- [ ] Type check passes (`tsc --noEmit`). No `ignoreBuildErrors`.
- [ ] Lint passes (ESLint).
- [ ] axe-core accessibility scan: zero violations.
- [ ] Playwright overflow assertion: `document.body.scrollWidth <= window.innerWidth` at 375px, 768px, 1024px.
- [ ] No `any` types introduced.
- [ ] No direct ORM imports outside `repositories/`.

## 3. Tenant Isolation Tests

- **Positive:** Service A with tenant_1 context reads/writes tenant_1 data.
- **Negative:** Service A with tenant_1 context CANNOT read tenant_2 data — returns empty, not error (data doesn't "exist" for the wrong tenant).
- **Cross-tenant:** PlatformAdmin CAN read tenant_2 data; the access is audited.

## 4. Credit System Tests

- Estimate returns correct cost per pricing table.
- Reserve reduces available balance; commit finalizes; release restores.
- Insufficient balance → operation blocked (service throws `InsufficientCreditsError`).
- Concurrent reserves don't over-commit (pessimistic lock or CAS on balance).
- Ledger balance_after matches computed running balance.

## 5. Compliance Engine Tests

- Framework version creation is immutable (no update on committed versions).
- `evaluateUser` correctly computes COMPLIANT/LAPSING/LAPSED based on cert valid_until and active rules.
- Config version change triggers re-evaluation.
- Certificate expiry sweep marks EXPIRED and fires event.
- Auto-reassignment creates assignment with source=AUTO_LAPSE, duplicate-safe.

## 6. Content & Player Tests

- Published version immutability (UPDATE rejected by trigger/service).
- Content schema validates (invalid JSON shape rejected).
- Player advance gate: cannot advance until audio done + quizzes answered + sequences correct.
- Failed assessment resets training_status + clears completion_date.
- Translation overlay: present → rendered; missing → source fallback.
- RTL rendering: Arabic content + RTL layout; directional icons mirrored.

## 7. Responsive Tests (Playwright)

For each key page (dashboard, users, matrix, editor, player, learner dashboard, certificates):
```typescript
for (const width of [375, 768, 1024, 1440]) {
  test(`${page} has no overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(url);
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewWidth = await page.evaluate(() => window.innerWidth);
    expect(bodyWidth).toBeLessThanOrEqual(viewWidth);
  });
}
```

## 8. Fabrication Pipeline Tests

- Stage transitions follow the state machine (no illegal transitions).
- G1 rejection → re-roll increments version; original preserved.
- G2 partial rejection → only affected sub-modules regenerated.
- Credit check before each AI call; insufficient → blocked.
- Malformed AI JSON → retry with temperature=0; 3 failures → FAILED status.
- Compiled draft produces a valid ModuleVersion(DRAFT).

## 9. Test Data

- **Seed:** one demo tenant + Platform Admin + Tenant Admin + Author + Learner + a few modules, teams, designations, locations, and a minimal compliance framework.
- **Factories:** per-entity factory functions that create valid, tenant-scoped test data with unique constraints satisfied.
- **No production data** in tests. No real secrets.
