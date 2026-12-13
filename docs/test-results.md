# Test Results

Results from commands actually executed on the development machine (Windows, Node v26.15.0, npm 11.21.3).

| Gate | Command | Result |
|---|---|---|
| Unit and integrity tests | `npm test` | 5 files, 145 tests passed |
| Type check | `npm run typecheck` | No errors |
| Lint | `npm run lint` | No ESLint warnings or errors |
| Production build | `npm run build` | Succeeded, 8 routes generated |

## API smoke test (production build, `npm run start`)

| Request | Expected | Observed |
|---|---|---|
| `GET /api/health` | 200, status ok | ok, 100 payments, 445 audit events, 3 tenants |
| `GET /api/metrics?tenantId=all` | 100 total, 75/15/10 | 100 total, 75 settled, 15 pending, 10 failed, rate 0.75 |
| `GET /api/payments/PAY-0026?tenantId=harbor-bank` | Failed payment with ordered timeline | INITIATED, VALIDATED, ROUTED, SUBMITTED, FAILED; INSUFFICIENT_FUNDS |
| `GET /api/payments/PAY-0089?tenantId=meridian-bank` | Unknown-error fallback | UNKNOWN_ERROR explanation |
| `GET /api/payments/PAY-0026?tenantId=meridian-bank` | 404 (cross-tenant) | 404 |
| `GET /api/payments/DOES-NOT-EXIST?tenantId=harbor-bank` | 404 | 404 |
| `GET /api/payments?tenantId=all&rail=INVALID` | 400 | 400 |
| `GET /api/payments?tenantId=all&limit=-1` | 400 | 400 |
| `GET /api/payments` (no tenant) | 400 | 400 |
| `GET /` | 200 | 200 |

## Live deployment (https://optic-by-nymbus.vercel.app)

| Request | Observed |
|---|---|
| `GET /` | 200 |
| `GET /api/health` | ok, 100 payments, 445 audit events, 3 tenants |
| `GET /api/metrics?tenantId=all` | 100 total, 75 settled, 15 pending, 10 failed |
| `GET /api/payments/PAY-0026?tenantId=harbor-bank` | 5 events, INSUFFICIENT_FUNDS |
| `GET /api/payments/PAY-0026?tenantId=meridian-bank` | 404 |

## Collaboration capture script

`scripts/capture-collaboration.mjs` was run with sample input (output redirected to a temporary file): a valid JSON payload, non-JSON input, and empty input each produced one correctly formed JSONL line, and none of them failed. The two hooks were created with Kiro's hook tool.

Live capture is confirmed: after the hooks were created, `docs/collaboration/session-log.jsonl` was written during the same Kiro session. A `UserPromptSubmit` entry contained the exact prompt text, and a `Stop` entry was recorded at the end of a turn. The `Stop` payload contains only `session_id`, `hook_event_name` and `cwd`, so assistant replies are not captured.

## Visual check

Desktop (1440 px) and tablet (768 px) screenshots of the live site were captured with headless Edge and reviewed. The dashboard, metric cards, rail chart, filters and table rendered correctly at both widths, and the metric values matched the data (100 payments, $350,570.00 settled volume, 75.0% rate, 10 failed, 15 pending). The detail drawer, filter interactions and CSV download were not exercised, because the screenshots are static. Screenshots are in `docs/screenshots/`.

## Not yet verified

- Interaction review in a browser: detail drawer, filters, tenant switch, retry, CSV download.
- Keyboard and accessibility checks (TC-026).
- Export of the full earlier Kiro conversation (the hooks only record from when they were added).
- Fresh-clone install (`npm ci` from a clean checkout).
- GitHub Actions CI run (workflow is committed; no run result checked).
