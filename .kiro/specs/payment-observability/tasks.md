# PaymentLens — Implementation Tasks

Status reflects the repository as built. Each task lists the requirements it satisfies.

## Phase 0 — Setup and specification

- [x] 1. Scaffold Next.js 14 (App Router), TypeScript strict, Tailwind, Vitest, ESLint. _NFR-009, NFR-013_
- [x] 2. Write steering files for product, tech and structure. _Context for every session_
- [x] 3. Write requirements, design and tasks. _All_
- [x] 4. Configure automatic collaboration capture (Kiro hooks `UserPromptSubmit` and `Stop` writing `docs/collaboration/session-log.jsonl`). _Assessment requirement_

## Phase 1 — Data and business logic

- [x] 5. Define domain types in `lib/types.ts`. _FR-005, FR-006_
- [x] 6. Create tenants and 100 payments (75 settled, 15 pending, 10 failed) covering all rails and all 7 error codes. _FR-005, FR-006, NFR-016_
- [x] 7. Generate audit events from payments with `npm run seed:audit` so lifecycles match status. _FR-013, NFR-015_
- [x] 8. Failure rules for 7 codes plus unknown fallback. _FR-014 to FR-016_
- [x] 9. Metrics calculation with empty-dataset handling. _FR-001 to FR-004_
- [x] 10. Tenant-scoped query with rail, status, search, pagination and deterministic sort. _FR-007 to FR-011_
- [x] 11. CSV generation with formula-injection protection. _FR-020_

## Phase 2 — API

- [x] 12. Zod schemas for all query parameters. _NFR-004_
- [x] 13. Standard error responses, with sanitized server logging on 500. _NFR-007, NFR-014_
- [x] 14. Routes: health, tenants, metrics, payments, payments/[id]; cross-tenant returns 404. _FR-007, NFR-005_

## Phase 3 — Interface

- [x] 15. App shell with Sandbox label and Optic-aligned dark theme. _FR-021_
- [x] 16. Dashboard: four metric cards and rail chart (Recharts). _FR-001 to FR-004_
- [x] 17. Tenant selector; changing tenant closes the open detail. _FR-005, FR-007_
- [x] 18. Filters, paginated table, empty state. _FR-008 to FR-011, FR-017_
- [x] 19. Detail drawer with audit timeline, failure panel and pending context. _FR-012 to FR-016, FR-022_
- [x] 20. Loading and error states; Retry refetches; stale responses ignored. _FR-018, FR-019_
- [x] 21. CSV export button. _FR-020_

## Phase 4 — Verification

- [x] 22. Unit tests: metrics, queries, failure rules, export. _See traceability_
- [x] 23. Data integrity tests across all 100 payments. _NFR-015_
- [x] 24. Run `npm test`, `typecheck`, `lint`, `build`. Results in `docs/test-results.md`.
- [x] 25. Smoke test API locally and on the live deployment.
- [x] 26. CI workflow on GitHub Actions (latest runs pass).

## Phase 5 — Release

- [x] 27. README, decision records, test results.
- [x] 28. Deploy to Vercel: https://optic-by-nymbus.vercel.app/
- [x] 29. Desktop and tablet screenshots in `docs/screenshots/`.

## Not done

- [ ] Automated tests for UI states (loading, error, retry, empty). Verified by inspection only.
- [ ] Automated test for the 500 error path and logging.
- [ ] Keyboard and screen-reader accessibility audit (NFR-010 checked only by markup review).
- [ ] Fresh-clone install check (`npm ci` on a clean checkout), apart from the CI run.
- [ ] Stale-payment alerts (P1 in the product brief).
- [ ] OpenAPI document.
