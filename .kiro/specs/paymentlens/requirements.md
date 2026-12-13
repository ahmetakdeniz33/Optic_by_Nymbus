# PaymentLens — Requirements

## Context

PaymentLens is a standalone payment observability and audit explorer for a single financial institution's operations team. It uses synthetic local data only. The primary user is an operations analyst investigating a failed or delayed payment.

---

## Functional Requirements

### FR-01 Transaction List

1. The system SHALL display all transactions in a paginated or scrollable list, defaulting to most-recent-first order.
2. Each list row SHALL show: transaction ID, rail (ACH | RTP), direction (Credit | Debit), amount (USD), counterparty name, initiated timestamp, and status badge.
3. The system SHALL support free-text search across transaction ID, counterparty name, and amount (exact match on amount, substring on the others).
4. The system SHALL support filtering by rail (ACH, RTP, or All).
5. The system SHALL support filtering by status (Pending, Submitted, Completed, Returned, Rejected, or All).
6. The system SHALL support filtering by date range (initiated date, start and end, inclusive).
7. Active filters SHALL be visually indicated and individually clearable.
8. When no transactions match the active filters, the system SHALL display an empty state message rather than a blank list.

### FR-02 Summary Banner

9. Above the transaction list, the system SHALL display a summary banner containing: total transaction count, count of failed transactions (Returned + Rejected), count of pending transactions (Pending + Submitted), and total volume (USD) for the current filtered result set.
10. The summary banner SHALL update in real time as filters change.

### FR-03 Transaction Detail

11. Selecting a transaction SHALL open a detail view (slide-over drawer on desktop, full page on mobile) without leaving the list page.
12. The detail view SHALL display all fields from the list row plus: originating account (masked), receiving account (masked), reference memo, rail-specific trace ID, and settlement date (ACH only).
13. The detail view SHALL display a chronological event timeline. Each event SHALL show: timestamp, event name, and a one-sentence description.
14. For transactions in a terminal failure state (Returned, Rejected), the detail view SHALL display a Failure Explanation panel containing: failure code, plain-language reason, and a recommended action.
15. For transactions in a non-terminal state (Pending, Submitted), the detail view SHALL display a Status Context panel explaining what the current state means and the expected next event.
16. The detail view SHALL be closeable, returning the analyst to the list with filters preserved.

### FR-04 Failure Intelligence

17. Every ACH Return SHALL map to a specific R-code (minimum: R01, R02, R10) with a unique plain-language reason and recommended action.
18. Every RTP Rejection SHALL map to a specific reject reason code (minimum: AC04 — closed account, AM04 — insufficient funds, AG01 — not RTP-enabled) with a unique plain-language reason and recommended action.
19. Failure explanations SHALL be deterministic: the same failure code always produces the same explanation text.
20. Recommended actions SHALL be concrete and specific (e.g. "Contact the customer to obtain an updated account number" rather than "Review the error").

### FR-05 Data

21. The system SHALL load transaction data from a local static JSON file at build time (no network calls, no database).
22. The dataset SHALL contain at least 60 transactions covering: both rails, both directions, all defined status values, and all defined failure codes.
23. ACH transaction timestamps SHALL respect realistic settlement windows: Initiated to Submitted within same business day, Submitted to Settled/Returned T+1 or T+2.
24. RTP transaction timestamps SHALL reflect near-real-time settlement: Initiated to Completed or Rejected within 10 seconds.
25. Each transaction SHALL have a minimum of two timeline events; failed transactions SHALL have at least three.

### FR-06 CSV Export

26. The system SHALL provide an Export CSV button that downloads the current filtered result set as a UTF-8 CSV file.
27. The CSV SHALL include all list-view fields: transaction ID, rail, direction, amount, counterparty name, initiated timestamp, and status.
28. The exported filename SHALL include the export timestamp (e.g. `paymentlens-export-2024-01-15T14-30.csv`).

### FR-07 Non-Functional

29. The application SHALL render correctly on viewports 375px wide and above.
30. All status badges SHALL use color AND a text label (not color alone) to meet basic accessibility contrast requirements.
31. The application SHALL load and be interactive within 3 seconds on a modern laptop with no network throttling.
32. All TypeScript types SHALL be strict (no `any`).

---

## Out of Scope (MVP)

- Authentication or access control
- Multi-tenant switching
- Wire and FedNow rails
- Live data feeds or WebSocket updates
- Payment initiation or modification
- Role-based permissions
- Charting or trend visualizations beyond the summary banner
