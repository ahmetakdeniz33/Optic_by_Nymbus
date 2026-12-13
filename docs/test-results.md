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

`scripts/capture-collaboration.mjs` was run with sample input (output redirected to a temporary file): a valid JSON payload, non-JSON input, and empty input each produced one correctly formed JSONL line, and none of them failed. The two hooks were created with Kiro's hook tool and activate on the next session start. Capture in a live Kiro session is not yet confirmed (see below).

## Not yet verified

- Visual and interaction review of the UI in a browser (layout, drawer, filters, export download).
- Keyboard and accessibility checks (TC-026).
- Responsive layout at tablet width.
- Collaboration hook capture (TC-031).
- Fresh-clone install (`npm ci` from a clean checkout).
- GitHub Actions CI run (workflow is committed; no run result checked).
