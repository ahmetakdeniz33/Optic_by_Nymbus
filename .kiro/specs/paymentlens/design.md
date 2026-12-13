# PaymentLens — Technical Design

## Stack

| Concern | Choice | Reason |
|---|---|---|
| Framework | Next.js 14 (App Router) | File-based routing, RSC for static data loading, good TypeScript defaults |
| Language | TypeScript 5, strict mode | Required by FR-32 |
| Styling | Tailwind CSS 3 | Utility-first, no runtime CSS cost |
| Charts | None (MVP) | Summary banner uses plain numbers; no charting library needed |
| Data | Local JSON, imported at module level | FR-21: no network calls |
| Testing | Vitest + React Testing Library | Fast, ESM-native, works with Next.js |

---

## Data Model

### Core types (`src/types/payment.ts`)

```ts
export type Rail = 'ACH' | 'RTP';
export type Direction = 'Credit' | 'Debit';

export type AchStatus = 'Pending' | 'Submitted' | 'Settled' | 'Returned';
export type RtpStatus = 'Pending' | 'Completed' | 'Rejected';
export type PaymentStatus = AchStatus | RtpStatus;

// ACH failure codes
export type AchReturnCode = 'R01' | 'R02' | 'R10';

// RTP rejection codes (ISO 20022 reason codes)
export type RtpRejectCode = 'AC04' | 'AM04' | 'AG01';

export type FailureCode = AchReturnCode | RtpRejectCode;

export interface TimelineEvent {
  id: string;
  timestamp: string;        // ISO 8601
  eventName: string;        // e.g. "Payment Submitted to ACH Operator"
  description: string;      // one sentence
}

export interface FailureDetail {
  code: FailureCode;
  reason: string;           // plain-language, one sentence
  recommendedAction: string; // concrete next step
}

export interface Transaction {
  id: string;               // e.g. "TXN-20240115-0042"
  rail: Rail;
  direction: Direction;
  amountCents: number;      // store as integer cents to avoid float issues
  counterpartyName: string;
  counterpartyAccountMasked: string;  // e.g. "****4821"
  originatingAccountMasked: string;   // e.g. "****1107"
  referenceMemo: string;
  traceId: string;          // rail-specific trace number
  initiatedAt: string;      // ISO 8601
  settlementDate?: string;  // ISO 8601 date, ACH only
  status: PaymentStatus;
  timeline: TimelineEvent[];
  failureDetail?: FailureDetail; // present only when status is Returned | Rejected
}
```

### Failure code registry (`src/data/failureCodes.ts`)

A static lookup object keyed by `FailureCode`. The detail view reads from this registry rather than embedding strings in the transaction data. This satisfies FR-19 (deterministic) and makes copy changes a single-file edit.

```ts
export const FAILURE_CODE_REGISTRY: Record<FailureCode, Omit<FailureDetail, 'code'>> = {
  R01: {
    reason: 'The receiving account had insufficient funds at the time of settlement.',
    recommendedAction: 'Contact the customer to arrange an alternative payment method or retry after confirming funds are available.',
  },
  R02: {
    reason: 'The receiving account has been closed.',
    recommendedAction: 'Contact the customer to obtain an active account number before resubmitting.',
  },
  R10: {
    reason: 'The account holder has notified their bank that this debit was not authorized.',
    recommendedAction: 'Suspend further debits to this account and escalate to the compliance team for review.',
  },
  AC04: {
    reason: 'The destination account is closed and cannot receive RTP payments.',
    recommendedAction: 'Contact the beneficiary to obtain an active account number.',
  },
  AM04: {
    reason: 'The destination account has insufficient funds or has exceeded its credit limit.',
    recommendedAction: 'Advise the sender to retry at a later time or use an alternative payment method.',
  },
  AG01: {
    reason: 'The destination account is not enrolled in RTP and cannot receive instant payments.',
    recommendedAction: 'Resubmit via ACH or Wire, or advise the beneficiary to enable RTP with their bank.',
  },
};
```

### Amount formatting

Always format from cents: `(amountCents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })`.

---

## Synthetic Data

### Volume and coverage (`src/data/transactions.json`)

| Rail | Status | Count |
|---|---|---|
| ACH | Pending | 5 |
| ACH | Submitted | 8 |
| ACH | Settled | 20 |
| ACH | Returned (R01) | 5 |
| ACH | Returned (R02) | 4 |
| ACH | Returned (R10) | 3 |
| RTP | Pending | 3 |
| RTP | Completed | 15 |
| RTP | Rejected (AC04) | 4 |
| RTP | Rejected (AM04) | 4 |
| RTP | Rejected (AG01) | 3 |
| **Total** | | **74** |

### Timestamp rules

**ACH:**
- `initiatedAt`: business day, 08:00–17:00 ET
- Submitted event: same day, 1–4 hours after initiation
- Settled/Returned event: T+1 or T+2, 06:00–09:00 ET (morning settlement window)

**RTP:**
- `initiatedAt`: any hour (RTP is 24/7)
- Completed/Rejected event: 2–9 seconds after initiation

### Counterparty names

Use realistic-sounding but fictional names. Mix individuals and business names across both rails. Include at least 15 unique counterparty names across the dataset.

---

## Application Structure

```
src/
  app/
    layout.tsx              # Root layout: nav bar, font, global styles
    page.tsx                # Transaction list page (default route)
    globals.css
  components/
    TransactionList.tsx     # Renders filtered rows, owns no filter state
    TransactionRow.tsx      # Single row, onClick opens drawer
    TransactionDrawer.tsx   # Slide-over detail panel
    Timeline.tsx            # Chronological event list
    FailurePanel.tsx        # Failure explanation + recommended action
    StatusContextPanel.tsx  # Non-terminal state explanation
    FilterBar.tsx           # Search input + rail/status/date filters
    SummaryBanner.tsx       # Aggregate stats for current result set
    StatusBadge.tsx         # Colored + labeled badge component
    ExportButton.tsx        # CSV export trigger
  data/
    transactions.json       # Synthetic dataset (74 records)
    failureCodes.ts         # FAILURE_CODE_REGISTRY
  types/
    payment.ts              # All TypeScript interfaces and union types
  lib/
    filters.ts              # Pure filter functions (testable)
    export.ts               # CSV generation (testable)
    format.ts               # Amount, date, duration formatters
  __tests__/
    filters.test.ts
    export.test.ts
    format.test.ts
```

---

## Routing

Single route: `/`. All state (selected transaction, active filters) lives in React state on the page component. No URL-based filter persistence in MVP (would add ~1 hour).

The drawer uses a conditional render controlled by `selectedTransactionId: string | null`. No separate route for the detail view.

---

## State Management

No external state library. All state lives in `page.tsx` via `useState`:

```ts
const [search, setSearch] = useState('');
const [railFilter, setRailFilter] = useState<Rail | 'All'>('All');
const [statusFilter, setStatusFilter] = useState<PaymentStatus | 'All'>('All');
const [dateRange, setDateRange] = useState<{ start: string; end: string } | null>(null);
const [selectedId, setSelectedId] = useState<string | null>(null);
```

Filtered results are derived via `useMemo` calling pure functions from `lib/filters.ts`. This keeps filter logic unit-testable independently of React.

---

## Component Responsibilities

**`FilterBar`** — Renders search input, rail select, status select, and date range inputs. Calls parent-provided setter callbacks on change. Displays active filter chips with individual clear buttons.

**`SummaryBanner`** — Receives the filtered `Transaction[]` array. Computes and displays: count, failure count, pending count, total volume. No internal state.

**`TransactionList`** — Receives filtered `Transaction[]` and `onSelect` callback. Renders `TransactionRow` for each. Shows empty state when array is empty.

**`TransactionRow`** — Pure display. Receives one `Transaction`. Calls `onSelect(transaction.id)` on click.

**`TransactionDrawer`** — Receives `transaction: Transaction | null` and `onClose`. Renders as a fixed-position slide-over. Contains `Timeline`, `FailurePanel` or `StatusContextPanel`.

**`Timeline`** — Receives `TimelineEvent[]`. Renders a vertical timeline with connector lines.

**`FailurePanel`** — Receives `FailureDetail`. Renders code badge, reason, and recommended action in a visually distinct (amber/red) panel.

**`StatusContextPanel`** — Receives `status: PaymentStatus` and `rail: Rail`. Renders a blue informational panel with state explanation and expected next event.

**`StatusBadge`** — Receives `status: PaymentStatus`. Returns a `<span>` with Tailwind color classes and text label. Color + label satisfies FR-30.

**`ExportButton`** — Receives filtered `Transaction[]`. On click, calls `lib/export.ts` to generate CSV blob and triggers browser download.

---

## Status Badge Colors

| Status | Background | Text | Label |
|---|---|---|---|
| Pending | yellow-100 | yellow-800 | Pending |
| Submitted | blue-100 | blue-800 | Submitted |
| Settled / Completed | green-100 | green-800 | Settled / Completed |
| Returned | red-100 | red-800 | Returned |
| Rejected | red-100 | red-800 | Rejected |

---

## CSV Format

Headers: `Transaction ID,Rail,Direction,Amount,Counterparty,Initiated At,Status`

Amount formatted as plain decimal (e.g. `1250.00`), not currency-formatted, so spreadsheet tools parse it correctly.

---

## Testing Strategy

Unit tests cover pure functions only. No component rendering tests in MVP (time constraint).

| Test file | What it covers |
|---|---|
| `filters.test.ts` | Search match, rail filter, status filter, date range filter, combined filters, empty result |
| `export.test.ts` | CSV header row, data row formatting, amount decimal format, filename timestamp format |
| `format.test.ts` | Currency formatting from cents, date display formatting, duration display |
