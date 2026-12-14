# Optic by Nymbus — Technical Design

## Overview

A single Next.js 14 App Router application. Route handlers under `app/api` expose read-only JSON endpoints. They validate input with Zod, enforce tenant scope, and call pure functions in `lib/` that read typed JSON fixtures. The client page fetches those endpoints. There is no database and no external service.

```
Browser (app/page.tsx, components/)
   │  fetch
   ▼
Route handlers (app/api/*)      validate (Zod) → scope tenant → call lib → shape response / error
   │
   ▼
lib/ (payments, metrics, audit, failure-rules, export)   pure functions, no I/O
   │
   ▼
lib/seed.ts → data/*.json       tenants, payments, audit events (deterministic fixtures)
```

## Stack

| Concern | Choice | Reason |
|---|---|---|
| Framework | Next.js 14.2 App Router | UI and API in one deployable project |
| Language | TypeScript, strict | NFR-009 |
| Styling | Tailwind CSS with the Optic palette | Consistent dark theme |
| Charts | Recharts | Rail activity chart |
| Validation | Zod | NFR-004 |
| Data | JSON fixtures | NFR-016, NFR-017 |
| Tests | Vitest | Fast unit tests of pure logic |
| CI / hosting | GitHub Actions / Vercel | Lint, typecheck, test and build on every push |

## Data model (`lib/types.ts`)

- `PaymentRail`: `ACH | WIRE | RTP | FEDNOW`
- `PaymentStatus`: `PENDING | SETTLED | FAILED`
- `ErrorCode`: `INSUFFICIENT_FUNDS | INVALID_BENEFICIARY | RAIL_UNAVAILABLE | VALIDATION_FAILED | DUPLICATE_REFERENCE | PROCESSING_TIMEOUT | UNKNOWN_ERROR`. These are application-level synthetic codes, not official ACH, RTP, FedNow or wire network codes.
- `Payment`: `paymentId`, `tenantId`, `rail`, `amountMinor` (integer cents), `currency` ("USD"), `status`, `counterpartyName`, `createdAt`, `updatedAt` (UTC ISO 8601), `errorCode | null`.
- `AuditEvent`: `eventId`, `paymentId`, `eventType`, `timestamp`, `source`, `message`, optional `errorCode`.
- `FailureExplanation`: `code`, `title`, `description`, `recommendedAction`.
- `Metrics`, `PaginatedPayments`, `PaymentDetail` (payment, audit events, failure explanation or null).

Money is stored as integer cents and formatted only at the display edge. Timestamps are stored in UTC and displayed in the viewer's local time with a zone label.

## Seed data

- 3 tenants: Harbor Bank (35 payments), Summit Credit Union (30), Meridian Bank (35).
- 100 payments: 75 settled, 15 pending, 10 failed.
- Rails: ACH 37, Wire 17, RTP 23, FedNow 23.
- The 10 failed payments cover all 7 error codes (INSUFFICIENT_FUNDS 3, RAIL_UNAVAILABLE 2, one each of the others).
- Audit events are generated, not hand-written: `npm run seed:audit` runs `scripts/generate-audit-events.mjs`, which builds every payment's lifecycle from its record and fails if any timeline would be out of order.

Lifecycle by rail:
- RTP and FedNow: INITIATED, VALIDATED, ROUTED, then the terminal event, all within seconds.
- ACH and Wire: INITIATED, VALIDATED, ROUTED, SUBMITTED, then the terminal event. ACH terminates the next business morning, Wire within an hour.
- Pending: INITIATED, VALIDATED, ROUTED, PENDING. The payment's `updatedAt` equals the PENDING event time.

The lifecycle is a simplified synthetic model. It does not represent rail-specific return windows or reversal rules.

## Failure rules (`lib/failure-rules.ts`)

A static registry keyed by `ErrorCode`. `explainFailure(code)` returns the same output for the same input. Unknown or null codes return the `UNKNOWN_ERROR` entry, which tells the analyst to review the audit timeline and escalate, and never names a cause. Recommended actions avoid advising a resend until the original payment's final status is confirmed (notably for `PROCESSING_TIMEOUT` and `DUPLICATE_REFERENCE`). The registry file is the source of truth for the exact text.

## API

All routes are GET only. Responses use JSON.

| Route | Query | Success | Errors |
|---|---|---|---|
| `/api/health` | none | status, version, record counts | none |
| `/api/tenants` | none | `{ data: Tenant[] }` | none |
| `/api/metrics` | `tenantId` | `Metrics` | 400, 500 |
| `/api/payments` | `tenantId`, `rail`, `status`, `search` (max 100), `page`, `limit` (1 to 100) | `PaginatedPayments` | 400, 500 |
| `/api/payments/[id]` | `tenantId` | `PaymentDetail` | 400, 404, 500 |

`tenantId` is required; `all` selects every tenant. Payments sort newest first with `paymentId` as the tie-breaker. A payment requested under a different tenant returns 404, the same as a missing payment, so the API does not confirm that it exists.

Error body: `{ "error": { "code", "message", "requestId" } }`. Codes: `INVALID_QUERY` (400), `NOT_FOUND` (404), `INTERNAL_ERROR` (500). On a 500, `internalError(route)` logs one JSON line with the same `requestId`, the route, the status and the error code, and nothing else: no stack trace, query values or payment data.

## Client design

`app/page.tsx` owns state: tenant, rail, status, search, page, selected payment, and the fetched data. It runs three effects:
1. Metrics, keyed on the tenant.
2. The current table page, keyed on tenant, filters and page.
3. The filtered set of up to 100 payments, which feeds the rail chart and the CSV export.

Each effect ignores its response if a newer request has started (a cancelled flag in the cleanup), so quickly switching tenant or filter cannot show stale data. A Retry button increments a reload counter that is a dependency of the effect, which re-runs the request. Changing the tenant clears the selected payment and resets the page to 1.

`components/payment-detail.tsx` fetches `/api/payments/[id]` when a payment is selected, closes on Escape or backdrop click, and has its own loading, error and retry states.

Component map: `metric-card`, `rail-chart`, `tenant-selector`, `payment-filters`, `payment-table`, `payment-detail`, `audit-timeline`, `failure-panel`, `status-badge`, `feedback-state`.

Status is always shown with a text label and a dot, never color alone. The table's ACH badge is neutral grey so the pink Optic accent is not confused with the Failed status.

## Design tokens

Background `#07072F`, surface `#0E0E3D`, raised surface `#16164A`, border `#1E1E5A`, accent `#F20D65`, accent hover `#A80050`, highlight `#FF91A9`, text `#FFFFFF` and `#94A3B8`. Settled uses green, Pending amber, Failed the accent pink. The palette follows the Optic by Nymbus brand guidance in the repository.

## Error handling summary

| Situation | Behavior |
|---|---|
| Invalid query parameter | 400 with the first validation message |
| Unknown or cross-tenant payment | 404 |
| Unexpected exception | Sanitized log, generic 500 |
| Network or server failure in the UI | Error state with Retry |
| No matching payments | Empty state |
| Unknown error code | Generic escalation guidance |
| Empty dataset | Zero counts and "N/A" settlement rate |

## Collaboration capture

Two Kiro command hooks, `capture-prompts` (`UserPromptSubmit`) and `capture-turn-end` (`Stop`), run `scripts/capture-collaboration.mjs`. It appends Kiro's raw hook payload with a timestamp to `docs/collaboration/session-log.jsonl` and never fails or prints. In a live session the prompt payload contains the prompt text. The Stop payload contains only the session ID, so assistant responses are not captured by hooks.

## Testing

| File | Covers |
|---|---|
| `tests/metrics.test.ts` | Totals, settled volume, rate, empty dataset |
| `tests/payments.test.ts` | Tenant scope, rail, status, search, AND logic, pagination, cross-tenant null |
| `tests/failure-rules.test.ts` | All 7 codes, distinct output, unknown and null fallback |
| `tests/export.test.ts` | Headers, decimal amounts, escaping, formula neutralization, filename |
| `tests/integrity.test.ts` | Distribution, unique IDs, no orphans, and per payment: chronological timeline, terminal event matches status, error code agrees |

Not covered by automated tests: UI states and the 500 logging path.

## Limitations

- Tenant selection is not authenticated. The server filters by the requested tenant, which demonstrates the boundary but is not production isolation.
- Audit history is static fixtures, not append-only or tamper-evident.
- Failure codes are synthetic and rail-agnostic.
- The lifecycle model is simplified.
