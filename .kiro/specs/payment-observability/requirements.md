# PaymentLens — Requirements

## Context

PaymentLens is a standalone, read-only payment observability and audit explorer for financial institution operations teams. It uses synthetic local data only. The primary user is a payment operations analyst investigating a failed or delayed payment.

---

## Functional Requirements

### FR-001 — Total payment count
WHEN the dashboard loads for a selected tenant,
THE SYSTEM SHALL display the total count of payments within that tenant's scope.
ACCEPTANCE: Count matches the number of records in the seed dataset for that tenant.

### FR-002 — Settled payment volume
WHEN metrics are calculated,
THE SYSTEM SHALL display the sum of amountMinor for all SETTLED payments in scope.
ACCEPTANCE: Volume excludes PENDING and FAILED payments.

### FR-003 — Settlement rate
WHEN metrics are calculated,
THE SYSTEM SHALL display the settlement rate as settled count divided by total count.
IF the dataset is empty, THEN the system SHALL display "N/A" rather than a calculation error.

### FR-004 — Failed payment count
WHEN metrics are calculated,
THE SYSTEM SHALL display the count of FAILED payments in scope.

### FR-005 — Three fictional tenants
THE SYSTEM SHALL support three tenant scopes: Harbor Bank, Summit Credit Union, and Meridian Bank.
EACH tenant SHALL have an independent transaction dataset.

### FR-006 — Four payment rails
THE SYSTEM SHALL support four payment rails: ACH, Wire, RTP, and FedNow.

### FR-007 — Tenant filter
WHEN a tenant is selected,
THE SYSTEM SHALL display only records and metrics within that tenant's scope.
IF "All" is selected, THE SYSTEM SHALL display records across all tenants.

### FR-008 — Rail filter
WHEN a rail filter is applied,
THE SYSTEM SHALL return only payments matching the selected rail.

### FR-009 — Status filter
WHEN a status filter is applied,
THE SYSTEM SHALL return only payments matching PENDING, SETTLED, or FAILED.

### FR-010 — Payment ID search
WHEN a search term is entered,
THE SYSTEM SHALL perform case-insensitive partial matching against payment IDs and counterparty names.

### FR-011 — Combined filters
WHEN multiple filters are active,
THE SYSTEM SHALL apply all conditions using AND logic.

### FR-012 — Transaction detail view
WHEN an analyst selects a payment,
THE SYSTEM SHALL display: payment ID, tenant, rail, amount, status, created timestamp, updated timestamp, and error code if present.

### FR-013 — Audit timeline
WHEN a payment detail is opened,
THE SYSTEM SHALL display all audit events for that payment in chronological order (oldest first).
EACH event SHALL show: timestamp, event type, source, and message.

### FR-014 — Failure explanation
IF a payment contains a recognized error code,
THE SYSTEM SHALL display the associated failure explanation and recommended next action.

### FR-015 — Recommended action
THE SYSTEM SHALL display a concrete recommended action for every recognized error code.
Recommendations SHALL come from predefined deterministic rules, not generated text.

### FR-016 — Unknown error code fallback
IF a payment contains an unrecognized error code,
THE SYSTEM SHALL display a generic investigation recommendation without inventing a failure reason.
THE SYSTEM SHALL NOT infer a terminal failure from an elapsed time threshold alone.

### FR-017 — Empty state
WHEN a query returns no results,
THE SYSTEM SHALL display a helpful empty state message rather than a blank or broken layout.

### FR-018 — API error state
WHEN an API request fails,
THE SYSTEM SHALL display a meaningful error message and a retry action.

### FR-019 — Loading state
WHILE a request is in progress,
THE SYSTEM SHALL display a loading indicator.

### FR-020 — CSV export (P1)
WHEN the analyst triggers export,
THE SYSTEM SHALL download the current filtered result set as a UTF-8 CSV file.
The export SHALL respect the active tenant scope and all active filters.
CSV values SHALL be escaped to prevent spreadsheet formula injection.

### FR-021 — Synthetic data label
THE SYSTEM SHALL display a persistent "Sandbox" or "Synthetic Data" label so users cannot mistake the application for a live system.

---

## Non-Functional Requirements

### NFR-001 — Performance
Initial dashboard load target: under 2 seconds locally.

### NFR-002 — API response
Filtered API response target: under 500ms for 100 records locally.

### NFR-003 — Security
No real financial credentials or customer data anywhere in the codebase or repository.

### NFR-004 — Input validation
All API query parameters SHALL be validated with Zod before processing.

### NFR-005 — Tenant isolation
Tenant scope SHALL be enforced server-side on every API request.

### NFR-006 — Privacy
No personally identifiable information in the seed dataset.

### NFR-007 — Graceful errors
Invalid requests and missing records SHALL be handled gracefully with standard error responses.

### NFR-008 — Maintainability
UI, API, business logic, and data access SHALL be in separate layers.

### NFR-009 — Type safety
TypeScript strict mode. No `any` types.

### NFR-010 — Accessibility
Keyboard navigation, visible focus indicators, and meaningful labels on all interactive elements.

### NFR-011 — Status labels
Payment status SHALL be communicated through text labels, not color alone.

### NFR-012 — Responsiveness
Usable on desktop (1280px+) and tablet (768px+) viewports.

### NFR-013 — Reproducibility
package-lock.json committed. README documents exact setup steps.

### NFR-014 — Portability
Runs locally without paid services, API keys, or external accounts.

---

## Out of Scope (MVP)

- Authentication and role-based access control
- Payment initiation, modification, retry, or execution
- Real banking system integration
- LLM-generated explanations
- Microservices, Kafka, Kubernetes
- Real financial data or real customer PII
