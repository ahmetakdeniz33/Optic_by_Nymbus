<p align="center">
  <img src="optic-banner.png" width="100%" alt="Optic by Nymbus">
</p>

<h3 align="center">
  Multi-Tenant Payment Intelligence & Observability
</h3>


> ⚠️ Synthetic data demonstration. Independent take-home assessment prototype. Not an official Nymbus product. Does not process real financial transactions.
>
> Developed under the working name PaymentLens. The collaboration transcript and hook log keep that name as a historical record.

**Live demo:** https://optic-by-nymbus.vercel.app/

[![CI](https://github.com/ahmetakdeniz33/Optic_by_Nymbus/actions/workflows/ci.yml/badge.svg)](https://github.com/ahmetakdeniz33/Optic_by_Nymbus/actions/workflows/ci.yml)

---

## What it is

Optic by Nymbus is a read-only payment observability application that helps financial institution operations teams investigate failed or delayed transactions, understand payment lifecycle events, and determine appropriate next actions — all from a single interface.

**Core workflow:** Select a tenant → Find a transaction → Open the detail → Read the audit timeline → Read the failure explanation and recommended action.

---

## The problem

When a payment fails, an operations analyst may need to search multiple systems to understand what happened, what state the payment is in, and what to do next. Optic by Nymbus centralizes that information: chronological audit events, deterministic failure explanations, and concrete recommended actions — in one screen.

---

## Target users

- **Payment operations analyst** — primary. Investigates failed or delayed transactions.
- **Customer support representative** — secondary. Needs accurate status to communicate with customers.
- **Compliance analyst** — secondary. Reviews chronological transaction history.

---

## Features

| Feature | Status |
|---|---|
| Multi-tenant views (Harbor Bank, Summit Credit Union, Meridian Bank) | ✅ |
| Four payment rails (ACH, Wire, RTP, FedNow) | ✅ |
| Dashboard metrics (total, settled volume, settlement rate, failed count) | ✅ |
| Rail activity chart (Recharts) | ✅ |
| Search and filter (tenant, rail, status, free text) | ✅ |
| Paginated transaction table | ✅ |
| Transaction detail drawer | ✅ |
| Chronological audit timeline | ✅ |
| Failure explanations and recommended actions (7 error codes) | ✅ |
| Unknown error code fallback | ✅ |
| Loading, error, and empty states | ✅ |
| CSV export | ✅ |
| Server-side tenant scoping on all API routes | ✅ |
| Zod validation on all API inputs | ✅ |

---

## Screenshots

Desktop (1440 px) and tablet (768 px), captured from a local production build of the current code:

![Optic by Nymbus dashboard, desktop](docs/screenshots/dashboard-desktop.png)

![Optic by Nymbus dashboard, tablet](docs/screenshots/dashboard-tablet.png)

---

## Technology stack

Next.js 14 (App Router), TypeScript (strict), Tailwind CSS, Recharts, Zod, Vitest, GitHub Actions, Vercel. Data is local JSON fixtures. There is no database, no external API and no API key.

## Architecture

```
Browser (app/page.tsx + components/)
   ↓ fetch
Route handlers (app/api/*)   validate with Zod → enforce tenant scope → shape response or error
   ↓
lib/                         pure functions: payments, metrics, audit, failure-rules, export
   ↓
data/*.json                  tenants, 100 payments, 445 audit events
```

Layers stay separate: components never read the data files, and route handlers contain no business logic. Audit events are generated from the payment records (`npm run seed:audit`) so a payment's timeline always agrees with its status. Details: [`.kiro/specs/payment-observability/design.md`](.kiro/specs/payment-observability/design.md).

---

## Local setup

**Requirements:** Node.js 20+, npm

```bash
git clone https://github.com/ahmetakdeniz33/Optic_by_Nymbus.git
cd Optic_by_Nymbus
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Quality gates

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript strict mode
npm test           # Vitest (145 tests, including seed-data integrity checks)
npm run build      # Production build
```

Seed audit events are generated from `data/payments.json` so status, error code and timeline always agree:

```bash
npm run seed:audit
```

Executed results are recorded in [`docs/test-results.md`](docs/test-results.md).

---

## API overview

All endpoints are read-only (GET only). Zod validates all query parameters. Tenant scope is enforced server-side on every request.

| Endpoint | Description |
|---|---|
| `GET /api/health` | Application health + data check |
| `GET /api/tenants` | List all tenants |
| `GET /api/metrics?tenantId=harbor-bank` | Metrics scoped to tenant |
| `GET /api/payments?tenantId=harbor-bank&rail=ACH&status=FAILED&search=PAY&page=1&limit=20` | Paginated, filtered payment list |
| `GET /api/payments/PAY-0026?tenantId=harbor-bank` | Payment detail + audit events + failure explanation |

**Error shape:**
```json
{ "error": { "code": "NOT_FOUND", "message": "...", "requestId": "uuid" } }
```

A payment requested under the wrong tenant returns `404`, not data.

---

## Data model

```ts
type PaymentStatus = "PENDING" | "SETTLED" | "FAILED";
type PaymentRail   = "ACH" | "WIRE" | "RTP" | "FEDNOW";
type ErrorCode     = "INSUFFICIENT_FUNDS" | "INVALID_BENEFICIARY" | "RAIL_UNAVAILABLE"
                   | "VALIDATION_FAILED" | "DUPLICATE_REFERENCE" | "PROCESSING_TIMEOUT"
                   | "UNKNOWN_ERROR";
```

Amounts stored as integer cents (`amountMinor`). All timestamps UTC ISO 8601. 100 synthetic payments across 3 tenants: 75 settled, 15 pending, 10 failed.

---

## Product and engineering decisions

| Decision | Reasoning |
|---|---|
| Read-only application | Prevents accidental payment execution. The core user problem is investigation, not execution. |
| Synthetic JSON data | Zero infrastructure, fully reproducible, deterministic for testing. |
| Deterministic failure rules | An LLM could generate plausible but inaccurate financial explanations. Rule-based mappings are testable and trustworthy. |
| Integer monetary values | Prevents floating-point rounding errors in financial calculations. |
| Server-side tenant scoping | Demonstrates correct service boundary pattern. Cross-tenant queries return 404. |
| No external API | Adding an external API would introduce network dependency and infrastructure risk without improving the core investigation workflow. The assessment says "if it makes sense" — for synthetic data, it doesn't. See ADR-007 in `docs/decisions.md`. |
| Next.js App Router | Frontend and API in one project. Vercel deployment requires no configuration. |
| Zod validation | Runtime type safety at every API boundary. Invalid inputs fail fast with clear errors. |

Full ADRs: [`docs/decisions.md`](docs/decisions.md)

---

## External API decision

No external API is integrated, and none is needed to run the app. This is deliberate. Optic by Nymbus explains payments that already happened, so every fact it shows must come from a recorded event. A live exchange-rate, holiday-calendar or bank API would add a network dependency, an API key and a new failure mode without improving that workflow, and a synthetic-data demo gains nothing from live reference data. If Optic by Nymbus were connected to a real Payments Hub, the integration would be an authorized payment-event feed or webhook, which is listed under future improvements. Recorded as ADR-007 in [`docs/decisions.md`](docs/decisions.md).

---

## Security and known limitations

| Limitation | Impact | Future solution |
|---|---|---|
| No authentication | Any user can select any tenant | Identity provider + RBAC |
| Logical tenant filtering | Not production-grade isolation | Authenticated tenant claims |
| Synthetic data only | Cannot demonstrate real processing | Authorized sandbox API integration |
| No tamper-evident audit log | Not compliance-grade | Append-only immutable storage |
| Simplified error codes | App-level codes, not rail-specific | Rail-specific return/reject codes |

This application is **not** PCI DSS compliant, SOC 2 certified, or suitable for production financial use.

---

## Kiro spec-driven workflow

The requirements, design and tasks were drafted with the Kiro assistant before implementation began, then revised after the build so they describe the system as delivered. The earlier drafts are in git history. They were written by the assistant in chat, not generated through Kiro's dedicated Spec mode screens.

- **Requirements:** `.kiro/specs/payment-observability/requirements.md` — personas, 8 user stories with acceptance criteria, 22 functional and 17 non-functional requirements (EARS), and a traceability table
- **Design:** `.kiro/specs/payment-observability/design.md` — data model, API contracts, component architecture
- **Tasks:** `.kiro/specs/payment-observability/tasks.md` — 29 tasks with requirement references, plus a list of what is not done

Steering files in `.kiro/steering/` carry the product constraints, stack and structure into every session.

## AI collaboration

- **Summary:** [`docs/collaboration/COLLABORATION_SUMMARY.md`](docs/collaboration/COLLABORATION_SUMMARY.md) is a short account of who decided and did what. Each claim is labeled verified, owner-observed, AI recommendation or unverified, and cites a transcript turn.
- **Automatic capture:** two Kiro hooks (`.kiro/hooks/capture-prompts.json` and `capture-turn-end.json`) run `scripts/capture-collaboration.mjs` on every prompt and at the end of every agent turn. The script appends Kiro's raw payload, unmodified and timestamped, to [`docs/collaboration/session-log.jsonl`](docs/collaboration/session-log.jsonl). No model writes that file.
- **What the log contains:** the prompts sent after the hooks were added. The end-of-turn payload holds only a session ID, so assistant replies are not in the log, and earlier prompts are not either. The transcript below covers the whole session.
- **Narrative record:** [`docs/collaboration/history.md`](docs/collaboration/history.md) summarizes the key product and engineering decisions, including mistakes found and fixed. The AI assistant wrote it during the session, not the hooks, and the file says so.
- **Conversation transcript:** [`docs/collaboration/transcript.md`](docs/collaboration/transcript.md) is a sanitized, time-ordered record of the whole Kiro session, built from Kiro's own Export Chat output. It holds all 61 user messages (two large pasted documents are replaced by placeholders) and all 166 assistant reply segments (three quotations of the employer's instructions are redacted), with tool actions summarized one line each. System context, hidden reasoning, tool outputs and attachments are left out. The raw export is not published.
- **Redactions:** local file paths were replaced with `<PROJECT_DIR>` and `<HOME>` in the log and the transcript, and some content was removed from the transcript. Every change is listed in [`docs/collaboration/REDACTIONS.md`](docs/collaboration/REDACTIONS.md).
- **Hook definitions:** [`.kiro/hooks/`](.kiro/hooks/) and [`scripts/capture-collaboration.mjs`](scripts/capture-collaboration.mjs).
- **Decisions that changed the plan:** the assistant first proposed one tenant and two rails to protect the time budget. The owner then supplied a full product brief that restored three tenants and four rails. The design later moved to the official Optic palette taken from the owner's repository, and the audit data was regenerated by script after the assistant found payments whose timelines contradicted their status. Who decided what, and how well each claim is backed, is set out in the summary above.

## Deployment and rollback

Deploys from `main` to Vercel (framework auto-detected, no environment variables). GitHub Actions runs `npm ci`, lint, typecheck, test and build on every push.

Rollback: promote the previous successful deployment in Vercel, or `git revert <sha>` and push. There is no database, so no data migration to undo. After a rollback, check `/api/health` and open one failed payment.

---

AI collaboration history: [`docs/collaboration/history.md`](docs/collaboration/history.md)

---

## Future improvements

- Authentication and role-based access control
- Wire and FedNow rail-specific lifecycle details
- URL-based filter state (shareable investigation links)
- Live payment event ingestion via webhook
- Rail-specific ACH return codes (R01, R02, R10) and RTP reject codes (ISO 20022)
- Multi-currency support
- Stale payment alerts (payments pending beyond expected settlement window)
- Keyboard navigation throughout the transaction table

---

## Disclaimer

Independent take-home assessment prototype. Not an official Nymbus product. It is built with synthetic data, does not connect to any banking infrastructure, and does not process real financial transactions. All institution names, payment IDs, and counterparty names are fictional.
