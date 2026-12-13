# PaymentLens — Implementation Tasks

Each task produces a runnable or testable application state.

---

## Task 1 — Project scaffold and types ✅
- Config files: package.json, tsconfig.json, next.config.ts, tailwind.config.ts, postcss.config.mjs, .eslintrc.json, vitest.config.ts, .nvmrc, .gitignore
- lib/types.ts with all interfaces and union types
- Steering files and spec artifacts

## Task 2 — Seed data
- data/tenants.json (3 tenants)
- data/payments.json (100 payments)
- data/audit-events.json (300+ events)
- lib/seed.ts re-exports typed data
- Validates: all 7 error codes present, all 4 rails present, 75/15/10 distribution

## Task 3 — Business logic and lib layer
- lib/failure-rules.ts: explainFailure(code) → FailureExplanation
- lib/metrics.ts: calculateMetrics(payments) → Metrics
- lib/payments.ts: queryPayments(params) → PaginatedPayments
- lib/audit.ts: getAuditEvents(paymentId) → AuditEvent[]
- lib/format.ts: formatCurrency, formatDate, formatDateTime
- lib/export.ts: generateCsv(payments) → string
- lib/api-errors.ts: standard error helpers
- lib/validation.ts: Zod schemas

## Task 4 — API routes
- app/api/health/route.ts
- app/api/tenants/route.ts
- app/api/metrics/route.ts (Zod validated, tenant scoped)
- app/api/payments/route.ts (Zod validated, tenant scoped, paginated)
- app/api/payments/[id]/route.ts (tenant scope enforced, 404 on mismatch)

## Task 5 — Tests
- tests/setup.ts
- tests/metrics.test.ts
- tests/payments.test.ts
- tests/failure-rules.test.ts
- tests/export.test.ts
- All tests passing: npm test

## Task 6 — App shell and global styles
- app/globals.css (Tailwind base, Inter font import)
- app/layout.tsx (nav bar, Sandbox badge, page title)
- app/page.tsx (filter state, data fetching, layout composition)
- components/feedback-state.tsx (loading, error, empty variants)
- components/status-badge.tsx

## Task 7 — Dashboard and metrics
- components/metric-card.tsx
- components/rail-chart.tsx (Recharts BarChart)
- components/tenant-selector.tsx
- Dashboard renders 4 metric cards + rail chart

## Task 8 — Transaction table and filters
- components/payment-filters.tsx (search, rail, status selects + active chips)
- components/payment-table.tsx (paginated rows, sortable, clickable)
- Empty state via feedback-state.tsx
- Pagination controls

## Task 9 — Transaction detail and audit timeline
- components/audit-timeline.tsx
- components/failure-panel.tsx
- components/payment-detail.tsx (slide-over drawer)
- Drawer opens on row click, closes on backdrop/ESC
- Failure panel for FAILED, status context for PENDING

## Task 10 — CSV export
- Export button in payment-filters.tsx
- Calls /api/export or client-side generateCsv
- Respects active tenant + filters
- CSV injection safe

## Task 11 — CI, docs, README
- .github/workflows/ci.yml
- docs/decisions.md (ADRs)
- docs/collaboration/ (hook output)
- README.md (complete per Nymbus requirements)

## Task 12 — Polish and quality gates
- npm run lint ✓
- npm run typecheck ✓
- npm run test ✓
- npm run build ✓
- Responsive check at 768px
- Accessibility: focus indicators, aria labels, text status labels
- Fresh clone verification
