# Optic by Nymbus — Requirements

## Context

Optic by Nymbus is a standalone, read-only payment observability and audit explorer for financial institution operations teams. It uses synthetic local data only and never initiates, modifies, retries or settles a payment.

**Problem.** When a payment fails or stalls, an analyst has to check several systems to learn what state it is in, what happened, and what to do next. Optic by Nymbus answers three questions from one screen: where is the payment, what happened to it, and what should I check next.

**Product decisions that shape these requirements**
- Investigation matters more than visualization. The dashboard exists to lead the analyst to a payment, and the payment detail is the core of the product.
- Failure explanations are deterministic rules, not generated text. A wrong financial explanation is worse than none.
- A timeout is never presented as a confirmed failure, and the product never recommends resending a payment before its final status is established. Duplicate execution is a financial risk.
- Tenant selection is a demonstration mechanism. Without authentication it is logical separation, not production-grade isolation.

## Personas

| Persona | Role | Pain point | Goal |
|---|---|---|---|
| Payment operations analyst (primary) | Investigates failed and delayed payments | Searches several systems for one transaction | Find the payment's state and failure reason fast |
| Customer support representative | Answers customer questions about missing payments | Cannot see technical processing events | Give the customer an accurate status |
| Compliance and audit analyst | Reviews historical activity | Fragmented transaction histories | Read a chronological, evidence-based record |

These are hypothetical personas.

## User stories and acceptance criteria

**US-001 Monitor payment activity (analyst).** As an analyst, I want settlement metrics for my institution so that I can spot operational issues.
- Given the seed dataset, the dashboard shows 100 payments, 75 settled, 15 pending and 10 failed.
- Given an empty dataset, counts are zero and the settlement rate displays "N/A".

**US-002 Switch institutions (analyst).** As an analyst, I want to select a financial institution so that I only see its activity.
- Given Harbor Bank is selected, only Harbor Bank payments and metrics appear.
- Given a payment belongs to another tenant, requesting it under the selected scope returns 404.
- Given the tenant changes, the open payment detail is closed.

**US-003 Search and filter (support).** As a support representative, I want to search and filter payments so that I can find a customer's payment quickly.
- Searching `PAY-0026` returns that payment, case-insensitively and by partial match.
- Selecting ACH and Failed returns only failed ACH payments (AND logic).
- A search with no matches shows an empty state with guidance.

**US-004 Investigate a payment (analyst).** As an analyst, I want to open a payment and read its lifecycle so that I know what happened.
- The detail shows the payment fields, an audit timeline from oldest to newest, and only events belonging to that payment.
- The final timeline event agrees with the payment status.

**US-005 Understand failures (support).** As a support representative, I want a clear explanation and next step so that I can respond accurately.
- A recognized error code shows its mapped title, description and recommended action.
- An unrecognized code shows a generic escalation recommendation and does not invent a reason.
- A pending payment is never described as failed.
- The application offers no retry or resubmit action.

**US-006 Review audit history (compliance).** As a compliance analyst, I want each event's time, type, source and message so that I can review recorded activity.
- Events are read-only.
- The interface labels the data as synthetic and does not claim regulatory compliance or tamper-proof logging.

**US-007 Recover from errors (all users).** As a user, I want clear feedback when data cannot load so that I can recover.
- Loading shows an indicator.
- A failed request shows a message and a Retry button that repeats the request.

**US-008 Export (compliance, P1).** As a compliance analyst, I want to export the filtered list so that I can review it elsewhere.
- The export contains only the current filtered set, with consistent headers.
- Values are escaped, and cells beginning with a formula character are neutralized.

## Functional requirements

Format: EARS. Each requirement has an acceptance condition.

| ID | Requirement | Acceptance |
|---|---|---|
| FR-001 | WHEN the dashboard loads for a tenant scope, THE SYSTEM SHALL show the total payment count. | Count equals the scoped record count. |
| FR-002 | THE SYSTEM SHALL show settled volume as the sum of `amountMinor` for SETTLED payments. | Excludes PENDING and FAILED. |
| FR-003 | THE SYSTEM SHALL show settlement rate as settled count divided by total. IF the dataset is empty, THEN it SHALL show "N/A". | No divide-by-zero. |
| FR-004 | THE SYSTEM SHALL show the count of FAILED payments. | Counts FAILED only. |
| FR-005 | THE SYSTEM SHALL support three tenants: Harbor Bank, Summit Credit Union, Meridian Bank. | Each has its own payments. |
| FR-006 | THE SYSTEM SHALL support four rails: ACH, Wire, RTP, FedNow. | All four appear in the data and filters. |
| FR-007 | WHEN a tenant is selected, THE SYSTEM SHALL return only that tenant's records and metrics, enforced server-side. | Cross-tenant detail returns 404. |
| FR-008 | WHEN a rail filter is applied, THE SYSTEM SHALL return only matching payments. | Exact rail match. |
| FR-009 | WHEN a status filter is applied, THE SYSTEM SHALL return only matching payments. | PENDING, SETTLED or FAILED. |
| FR-010 | WHEN a search term is entered, THE SYSTEM SHALL match payment ID or counterparty name, case-insensitive and partial. | Both fields searched. |
| FR-011 | WHEN several filters are active, THE SYSTEM SHALL apply all of them (AND). | Combined result is the intersection. |
| FR-012 | WHEN a payment is selected, THE SYSTEM SHALL show ID, institution, rail, amount, status, created and updated times, counterparty and error code. | All fields present. |
| FR-013 | THE SYSTEM SHALL show the payment's audit events oldest first, each with time, type, source and message. | Strictly chronological. |
| FR-014 | IF a payment has a recognized error code, THEN THE SYSTEM SHALL show its explanation. | Text matches the code. |
| FR-015 | THE SYSTEM SHALL show a concrete recommended action for every recognized code, from predefined rules. | Same code always gives the same text. |
| FR-016 | IF an error code is unrecognized, THEN THE SYSTEM SHALL show a generic investigation recommendation without inventing a reason. | Falls back to UNKNOWN_ERROR. |
| FR-017 | WHEN a query returns nothing, THE SYSTEM SHALL show an empty state. | No blank layout. |
| FR-018 | WHEN a request fails, THE SYSTEM SHALL show an error message and a Retry action that repeats the request. | Retry refetches. |
| FR-019 | WHILE a request is in progress, THE SYSTEM SHALL show a loading indicator. | Visible during fetch. |
| FR-020 | WHEN the analyst exports, THE SYSTEM SHALL download the filtered set as CSV and neutralize formula-leading cells. | Respects tenant and filters. |
| FR-021 | THE SYSTEM SHALL show a persistent "Sandbox" label and state that the data is synthetic. | Visible on every page. |
| FR-022 | WHEN a payment is pending, THE SYSTEM SHALL explain what the status means and what usually happens next, per rail. | Never labeled failed. |

## Non-functional requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-001 | Performance | Initial dashboard load under 2 seconds locally. |
| NFR-002 | Performance | Filtered API response under 500 ms for 100 records locally. |
| NFR-003 | Security | No real credentials or customer data in the repository. |
| NFR-004 | Security | All API query parameters validated with Zod. |
| NFR-005 | Data isolation | Tenant scope enforced server-side on every request. |
| NFR-006 | Privacy | No personal customer information in seed data. |
| NFR-007 | Reliability | Invalid requests and missing records return standard errors, not stack traces. |
| NFR-008 | Maintainability | UI, API handlers, business logic and data access are separate. |
| NFR-009 | Type safety | TypeScript strict mode. |
| NFR-010 | Accessibility | Keyboard-operable controls, visible focus, labeled inputs. |
| NFR-011 | Accessibility | Status shown with text, not color alone. |
| NFR-012 | Responsiveness | Usable on desktop and tablet widths. |
| NFR-013 | Reproducibility | Lockfile committed; setup documented. |
| NFR-014 | Observability | Sanitized server error logging with a request ID that matches the response. |
| NFR-015 | Data integrity | Payment status agrees with its audit event history. |
| NFR-016 | Testability | Deterministic seed data and automated tests. |
| NFR-017 | Portability | Runs locally with no paid service or API key. |

## Data integrity rules (NFR-015)

- A SETTLED payment has exactly one terminal SETTLED event, and it is last.
- A FAILED payment has exactly one terminal FAILED event, it is last, and its error code equals the payment's.
- A PENDING payment has no terminal event.
- Events reference an existing payment, are strictly chronological, and start with INITIATED at the payment's creation time.
- Only FAILED payments carry an error code.

## Traceability

| Requirement | Implementation | Verification |
|---|---|---|
| FR-001 to FR-004 | `lib/metrics.ts`, `app/api/metrics`, `components/metric-card.tsx` | `tests/metrics.test.ts`, live smoke test |
| FR-005 to FR-007 | `lib/payments.ts`, `components/tenant-selector.tsx` | `tests/payments.test.ts` (tenant scope, cross-tenant null) |
| FR-008 to FR-011 | `lib/payments.ts`, `lib/validation.ts`, `components/payment-filters.tsx` | `tests/payments.test.ts` |
| FR-012, FR-013 | `components/payment-detail.tsx`, `components/audit-timeline.tsx`, `lib/audit.ts` | `tests/integrity.test.ts` (per-payment timeline) |
| FR-014 to FR-016 | `lib/failure-rules.ts`, `components/failure-panel.tsx` | `tests/failure-rules.test.ts` |
| FR-017 to FR-019 | `components/feedback-state.tsx`, `app/page.tsx` | Manual only (not automated) |
| FR-020 | `lib/export.ts`, export button in `payment-filters.tsx` | `tests/export.test.ts` |
| FR-021, FR-022 | `app/layout.tsx`, `components/payment-detail.tsx` | Visual check (screenshots) |
| NFR-004, NFR-007 | `lib/validation.ts`, `lib/api-errors.ts` | Live smoke test (400, 404) |
| NFR-014 | `lib/api-errors.ts` (`internalError`) | Not exercised by a test |
| NFR-015 | `scripts/generate-audit-events.mjs` | `tests/integrity.test.ts` |

## Out of scope for this MVP

- Authentication and role-based access control.
- Payment initiation, modification, retry or execution.
- Real banking integration or any external API (see ADR-007).
- LLM-generated explanations.
- Live event ingestion.
- Stale-payment alerts (listed as a future improvement).
- Real financial or customer data.
