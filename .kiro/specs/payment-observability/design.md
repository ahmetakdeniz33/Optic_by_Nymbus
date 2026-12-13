# PaymentLens — Technical Design

## Stack

| Concern | Choice | Reason |
|---|---|---|
| Framework | Next.js 14 App Router | File-based routing, API routes, RSC |
| Language | TypeScript 5, strict mode | NFR-009 |
| Styling | Tailwind CSS 3 + custom tokens | Dark fintech design system |
| Charts | Recharts | Rail activity bar chart |
| Validation | Zod | NFR-004: runtime API input validation |
| Data | Local JSON imported in lib/seed.ts | NFR-014: no external services |
| Testing | Vitest + React Testing Library | Fast, ESM-native |

---

## Data Model (`lib/types.ts`)

```ts
export type PaymentRail = "ACH" | "WIRE" | "RTP" | "FEDNOW";
export type PaymentStatus = "PENDING" | "SETTLED" | "FAILED";
export type InstitutionType = "BANK" | "CREDIT_UNION";

export type ErrorCode =
  | "INSUFFICIENT_FUNDS"
  | "INVALID_BENEFICIARY"
  | "RAIL_UNAVAILABLE"
  | "VALIDATION_FAILED"
  | "DUPLICATE_REFERENCE"
  | "PROCESSING_TIMEOUT"
  | "UNKNOWN_ERROR";

export interface Tenant {
  tenantId: string;       // e.g. "harbor-bank"
  name: string;           // e.g. "Harbor Bank"
  institutionType: InstitutionType;
}

export interface Payment {
  paymentId: string;      // e.g. "PAY-1001"
  tenantId: string;
  rail: PaymentRail;
  amountMinor: number;    // integer cents
  currency: "USD";
  status: PaymentStatus;
  counterpartyName: string;
  createdAt: string;      // ISO 8601 UTC
  updatedAt: string;      // ISO 8601 UTC
  errorCode: ErrorCode | null;
}

export type AuditEventType =
  | "INITIATED"
  | "VALIDATED"
  | "ROUTED"
  | "SUBMITTED"
  | "PENDING"
  | "SETTLED"
  | "FAILED";

export interface AuditEvent {
  eventId: string;
  paymentId: string;
  eventType: AuditEventType;
  timestamp: string;      // ISO 8601 UTC
  source: string;
  message: string;
  errorCode?: ErrorCode;
}

export interface FailureExplanation {
  code: string;
  title: string;
  description: string;
  recommendedAction: string;
}

export interface Metrics {
  totalPayments: number;
  settledPayments: number;
  pendingPayments: number;
  failedPayments: number;
  settledVolumeMinor: number;
  settlementRate: number | null;
  currency: "USD";
}

export interface PaginatedPayments {
  data: Payment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}
```

---

## Failure Code Registry (`lib/failure-rules.ts`)

Deterministic lookup. Same code always produces same explanation. Satisfies FR-014, FR-015, FR-016.

| Code | Title | Recommended Action |
|---|---|---|
| INSUFFICIENT_FUNDS | Insufficient available funds | Review available funds and follow exception procedure |
| INVALID_BENEFICIARY | Beneficiary validation failed | Verify beneficiary details before resubmitting |
| RAIL_UNAVAILABLE | Payment rail unavailable | Check rail status and follow exception procedure |
| VALIDATION_FAILED | Payment validation failed | Review all payment fields for errors |
| DUPLICATE_REFERENCE | Duplicate reference detected | Investigate the original transaction before resubmitting |
| PROCESSING_TIMEOUT | Processing timeout | Confirm final status before taking further action — do not retry without verification |
| UNKNOWN_ERROR | Unrecognized failure | Review audit events and escalate to senior operations |

---

## Seed Dataset (`data/`)

### tenants.json — 3 records

| tenantId | name | institutionType |
|---|---|---|
| harbor-bank | Harbor Bank | BANK |
| summit-credit-union | Summit Credit Union | CREDIT_UNION |
| meridian-bank | Meridian Bank | BANK |

### payments.json — 100 records

| Tenant | Rail | Status | Count |
|---|---|---|---|
| harbor-bank | ACH | SETTLED | 10 |
| harbor-bank | WIRE | SETTLED | 5 |
| harbor-bank | RTP | SETTLED | 5 |
| harbor-bank | FEDNOW | SETTLED | 5 |
| harbor-bank | ACH | PENDING | 3 |
| harbor-bank | WIRE | PENDING | 2 |
| harbor-bank | ACH | FAILED | 2 |
| harbor-bank | WIRE | FAILED | 1 |
| summit-credit-union | ACH | SETTLED | 8 |
| summit-credit-union | RTP | SETTLED | 5 |
| summit-credit-union | FEDNOW | SETTLED | 4 |
| summit-credit-union | ACH | PENDING | 3 |
| summit-credit-union | RTP | PENDING | 2 |
| summit-credit-union | ACH | FAILED | 2 |
| summit-credit-union | RTP | FAILED | 1 |
| meridian-bank | ACH | SETTLED | 7 |
| meridian-bank | WIRE | SETTLED | 5 |
| meridian-bank | FEDNOW | SETTLED | 5 |
| meridian-bank | RTP | SETTLED | 5 |
| meridian-bank | ACH | PENDING | 3 |
| meridian-bank | FEDNOW | PENDING | 2 |
| meridian-bank | WIRE | FAILED | 2 |
| meridian-bank | FEDNOW | FAILED | 1 |
| **Total** | | | **88** |

Remaining 12 distributed across rails to reach 100 total. All 7 error codes represented across FAILED payments. 75 SETTLED, 15 PENDING, 10 FAILED across all tenants.

### audit-events.json

Every payment has at minimum:
- INITIATED event (always first)
- VALIDATED event
- Terminal event matching payment status (SETTLED / FAILED / PENDING)

FAILED payments have at minimum 3 events including a FAILED event with errorCode.
Events are strictly chronological per payment.

---

## API Layer

### Route handlers (`app/api/`)

All routes: GET only. Zod validates query params. Tenant scope enforced before data access. Standard error shape on all failures.

```
GET /api/health
GET /api/tenants
GET /api/metrics?tenantId=harbor-bank
GET /api/payments?tenantId=harbor-bank&rail=ACH&status=FAILED&search=PAY&page=1&limit=20
GET /api/payments/[id]?tenantId=harbor-bank
```

### Zod schemas (`lib/validation.ts`)

```ts
const PaymentsQuerySchema = z.object({
  tenantId: z.string().min(1),
  rail: z.enum(["ACH","WIRE","RTP","FEDNOW","all"]).optional(),
  status: z.enum(["PENDING","SETTLED","FAILED","all"]).optional(),
  search: z.string().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
```

### Error responses (`lib/api-errors.ts`)

| HTTP | Code | Trigger |
|---|---|---|
| 200 | — | Success |
| 400 | INVALID_QUERY | Zod parse failure |
| 404 | NOT_FOUND | Payment not found or wrong tenant |
| 405 | METHOD_NOT_ALLOWED | Non-GET request |
| 500 | INTERNAL_ERROR | Unexpected server error |

---

## Component Architecture

```
app/page.tsx                   Client page — owns all filter state
  └── components/dashboard.tsx — layout wrapper
        ├── components/tenant-selector.tsx   — tenant switcher
        ├── components/metric-card.tsx       — 4× stat cards
        ├── components/rail-chart.tsx        — Recharts bar chart
        ├── components/payment-filters.tsx   — search + rail + status
        ├── components/payment-table.tsx     — paginated rows
        └── components/payment-detail.tsx    — slide-over drawer
              ├── components/audit-timeline.tsx
              ├── components/failure-panel.tsx
              └── components/status-badge.tsx

components/feedback-state.tsx  — reusable loading/error/empty
```

### State in `app/page.tsx`

```ts
const [tenantId, setTenantId] = useState("all");
const [rail, setRail] = useState("all");
const [status, setStatus] = useState("all");
const [search, setSearch] = useState("");
const [page, setPage] = useState(1);
const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
```

Fetches derive from state via `useSWR` or `useEffect` calling `/api/payments`. Detail drawer fetches `/api/payments/[id]` when `selectedPaymentId` is set.

---

## Design System

| Token | Value | Use |
|---|---|---|
| bg | #0F0F1A | Page background |
| surface | #1A1A2E | Cards, table rows |
| surface-2 | #252540 | Hover states, inputs |
| accent | #E91E8C | Primary action, links |
| accent-hover | #C2185B | Hover on accent |
| border | #2E2E4A | Dividers, borders |
| text-primary | #FFFFFF | Headings, values |
| text-secondary | #94A3B8 | Labels, metadata |
| settled | #10B981 | SETTLED badge |
| pending | #F59E0B | PENDING badge |
| failed | #EF4444 | FAILED badge |

---

## Testing Strategy

| File | Covers |
|---|---|
| tests/metrics.test.ts | calculateMetrics: correct totals, settlement rate, empty dataset |
| tests/payments.test.ts | queryPayments: tenant scope, rail filter, status filter, search, pagination, 404 |
| tests/failure-rules.test.ts | explainFailure: all 7 codes, unknown code fallback |
| tests/export.test.ts | generateCsv: headers, row format, amount decimal, CSV injection escape |

No component rendering tests in MVP (time constraint). Pure function coverage only.
