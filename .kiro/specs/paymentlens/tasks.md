# PaymentLens — Implementation Tasks

Each task produces a runnable application state. Work through them in order.
Estimated total: ~4.5 hours.

---

## Task 1 — Project Scaffold and Type System
**Estimate:** 20 min

- [ ] Initialise Next.js 14 app in the workspace root: `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"`.
- [ ] Install Vitest and React Testing Library: `npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom`.
- [ ] Add `vitest.config.ts` with jsdom environment and `@testing-library/jest-dom` setup.
- [ ] Add `"test": "vitest"` to `package.json` scripts.
- [ ] Create `src/types/payment.ts` with all interfaces and union types from the design doc.
- [ ] Create `src/data/failureCodes.ts` with the full `FAILURE_CODE_REGISTRY`.
- [ ] Create `src/lib/format.ts` with `formatCurrency(cents: number)`, `formatDate(iso: string)`, and `formatDateTime(iso: string)` functions.
- [ ] Create `src/lib/filters.ts` with `filterTransactions(transactions, filters)` pure function (stub returning all transactions initially).
- [ ] Create `src/lib/export.ts` with `generateCsv(transactions: Transaction[])` returning a CSV string, and `exportFilename()` returning a timestamped filename.
- [ ] Create `src/__tests__/format.test.ts` and verify all three format functions pass.
- [ ] Create `src/__tests__/export.test.ts` and verify header row, data row, amount format, and filename pattern.

**Acceptance:** `npm test` passes. `npm run dev` starts with the default Next.js page.

---

## Task 2 — Synthetic Dataset
**Estimate:** 45 min

- [ ] Create `src/data/transactions.json` containing 74 transactions per the data coverage table in the design doc.
- [ ] Each transaction must conform to the `Transaction` interface (TypeScript import will validate this at build time).
- [ ] ACH transactions must respect the settlement timestamp rules (Initiated same-day business hours, Settled/Returned T+1–T+2 morning).
- [ ] RTP transactions must have Completed/Rejected events within 10 seconds of initiation.
- [ ] Each failed transaction must have a `failureDetail` with a code from `FAILURE_CODE_REGISTRY`.
- [ ] Each transaction must have at least 2 timeline events; failed transactions at least 3.
- [ ] Include at least 15 unique counterparty names.
- [ ] Add a TypeScript file `src/data/index.ts` that imports the JSON and re-exports it as `const transactions: Transaction[]`.

**Acceptance:** `import { transactions } from '@/data'` compiles without type errors. Visual inspection of the JSON confirms timestamp plausibility for both rails.

---

## Task 3 — Filter Logic and Tests
**Estimate:** 30 min

- [ ] Implement `filterTransactions` in `src/lib/filters.ts` fully:
  - Search: case-insensitive substring on `counterpartyName` and `id`; exact decimal match on amount (compare search string to `(amountCents/100).toFixed(2)`).
  - Rail filter: exact match or 'All'.
  - Status filter: exact match or 'All'.
  - Date range: `initiatedAt` date (not time) falls within inclusive range.
  - All filters compose (AND logic).
- [ ] Expand `src/__tests__/filters.test.ts` to cover: search by ID, search by counterparty, search by amount, rail filter, status filter, date range filter, combined rail + status filter, empty result, and no filters (returns all).

**Acceptance:** All filter tests pass. `npm test` green.

---

## Task 4 — Core UI Shell
**Estimate:** 25 min

- [ ] Replace `src/app/page.tsx` with the list page shell: imports `transactions` from data, initialises all filter state, derives filtered results via `useMemo`, renders `FilterBar`, `SummaryBanner`, `TransactionList`, and `TransactionDrawer`.
- [ ] Create `src/app/layout.tsx` with a top nav bar showing the app name "PaymentLens" and the institution name "Meridian Bank Operations".
- [ ] Create `src/components/StatusBadge.tsx` per the color table in the design doc.
- [ ] Create `src/components/SummaryBanner.tsx` displaying total count, failure count, pending count, and total volume from the passed `Transaction[]`.
- [ ] Create `src/components/FilterBar.tsx` with search input, rail select, and status select (date range inputs deferred to Task 5).
- [ ] Verify the page renders without errors, shows the banner with correct totals for the unfiltered dataset, and the filter selects are functional.

**Acceptance:** `npm run dev` shows the shell page. Banner totals match the expected counts from the dataset. No TypeScript errors (`npm run build` clean).

---

## Task 5 — Transaction List and Row
**Estimate:** 30 min

- [ ] Create `src/components/TransactionRow.tsx`: displays transaction ID, rail badge, direction, formatted amount, counterparty name, formatted initiated timestamp, status badge. Entire row is clickable.
- [ ] Create `src/components/TransactionList.tsx`: renders a `TransactionRow` for each transaction in the filtered array. Shows an empty state ("No transactions match your filters. Try adjusting the search or filters.") when the array is empty.
- [ ] Add date range inputs to `FilterBar` (start date, end date, ISO date inputs). Wire up to `dateRange` state in `page.tsx`.
- [ ] Add active filter chips below the filter row: one chip per active filter (non-'All' rail, non-'All' status, non-empty search, date range). Each chip has an × button that clears that individual filter.
- [ ] Verify filtering works end-to-end: type a counterparty name, select a rail, the list updates and the banner updates.

**Acceptance:** Filtering across all four dimensions works. Empty state renders when filters produce no results. Banner counts update with every filter change.

---

## Task 6 — Transaction Drawer and Timeline
**Estimate:** 40 min

- [ ] Create `src/components/Timeline.tsx`: vertical timeline with a connector line, event dot, timestamp (formatted), event name in bold, and description in secondary text.
- [ ] Create `src/components/TransactionDrawer.tsx`:
  - Fixed-position slide-over from the right on desktop (w-full max-w-xl).
  - Full-screen on mobile.
  - Backdrop overlay that closes the drawer on click.
  - Header: transaction ID and close button (×).
  - Body sections: transaction fields (all from FR-12), then `Timeline`.
  - Footer area reserved for `FailurePanel` or `StatusContextPanel`.
  - Transition animation (translate-x, Tailwind transition classes).
- [ ] Wire `selectedId` state in `page.tsx`: clicking a row sets `selectedId`, closing the drawer sets it to `null`. Pass the matching transaction (or null) to `TransactionDrawer`.
- [ ] Verify drawer opens and closes. Timeline events render in chronological order. Fields display correctly for both ACH and RTP transactions (settlement date present for ACH, absent for RTP).

**Acceptance:** Clicking any row opens the drawer with correct data. ESC key or backdrop click closes it (add `useEffect` keyboard listener). Filters remain intact when drawer closes.

---

## Task 7 — Failure Intelligence Panels
**Estimate:** 35 min

- [ ] Create `src/components/FailurePanel.tsx`:
  - Amber/red left-border panel.
  - "Payment Failed" heading.
  - Failure code in a monospace badge (e.g. `R01`, `AM04`).
  - Plain-language reason paragraph.
  - "Recommended Action" section with the action text.
  - Reads from `FAILURE_CODE_REGISTRY` using the `failureDetail.code` from the transaction.
- [ ] Create `src/components/StatusContextPanel.tsx`:
  - Blue left-border panel.
  - Heading: "What happens next?"
  - Status-specific explanation paragraph.
  - Expected next event text.
  - Cover all non-terminal states: ACH Pending, ACH Submitted, RTP Pending.
- [ ] Render `FailurePanel` in the drawer when `status` is `Returned` or `Rejected`.
- [ ] Render `StatusContextPanel` in the drawer when `status` is `Pending` or `Submitted`.
- [ ] Verify all 6 failure codes render distinct text. Verify all 3 non-terminal states render distinct context text.

**Acceptance:** Opening a Returned ACH transaction shows the correct R-code, reason, and action. Opening a Rejected RTP transaction shows the correct ISO code and action. Opening a Pending transaction shows the status context panel.

---

## Task 8 — CSV Export
**Estimate:** 20 min

- [ ] Create `src/components/ExportButton.tsx`:
  - Receives `transactions: Transaction[]`.
  - On click: calls `generateCsv(transactions)` from `lib/export.ts`, creates a `Blob`, generates an object URL, creates a hidden `<a>` element, sets `download` to `exportFilename()`, clicks it, and revokes the URL.
  - Disabled (greyed out) when `transactions.length === 0`.
  - Label: "Export CSV (n)" where n is the current filtered count.
- [ ] Place `ExportButton` in the `FilterBar` row (right-aligned).
- [ ] Verify: download triggers, file opens in a spreadsheet tool, amounts are plain decimals, all 7 columns are present, filename includes the timestamp.

**Acceptance:** Exporting the unfiltered set downloads 74 rows + header. Exporting with an active filter downloads only the filtered subset. Amount column is numeric in Excel/Sheets.

---

## Task 9 — Polish and Validation
**Estimate:** 25 min

- [ ] Responsive check: test at 375px viewport width. Drawer goes full-screen. Table rows remain readable (hide less critical columns if needed, e.g. trace ID).
- [ ] Accessibility: confirm all status badges have both color and text. Confirm filter inputs have `<label>` elements. Confirm drawer has `role="dialog"` and `aria-label`.
- [ ] Run `npm run build` and fix any TypeScript or ESLint errors.
- [ ] Run `npm test` and confirm all tests pass.
- [ ] Final data review: spot-check 5–10 transactions to confirm timeline timestamps are plausible and failure codes match the `failureDetail` in the JSON.
- [ ] Update `src/app/layout.tsx` page title to "PaymentLens | Meridian Bank Operations".

**Acceptance:** `npm run build` exits clean. `npm test` all green. Manual check at 375px shows no broken layouts. All status badges show text labels.

---

## Deferred (post-MVP)

- URL-based filter state (sharable links)
- Wire and FedNow rails
- Keyboard navigation in the transaction list
- Dark mode
- Multi-tenant switching
- Live data via WebSocket or polling
