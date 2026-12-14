# Test Results

Results from commands actually executed on the development machine (Windows, Node v26.15.0, npm 11.21.3).

| Gate | Command | Result |
|---|---|---|
| Unit and integrity tests | `npm test` | 5 files, 145 tests passed |
| Type check | `npm run typecheck` | No errors |
| Lint | `npm run lint` | No ESLint warnings or errors |
| Production build | `npm run build` | Succeeded, 8 of 8 static pages generated, 7 routes listed |

Final run before submission: all four commands above were re-run on the final code and exited 0 (145 of 145 tests passed; the build printed nothing to stderr). One earlier build attempt in this final pass failed with `EBUSY: resource busy or locked` on a file inside `node_modules`. That was a file lock on the Windows/OneDrive working folder, not a code error, and the same command passed on retry. The final pass also exposed that `/api/metrics` and `/api/payments` logged two spurious 500 lines during the build, because Next.js probes route handlers before deciding they are dynamic and the handlers' `try/catch` reported that signal as an error. Both routes now declare `export const dynamic = "force-dynamic"`, and the build is silent. `npm ci` was not run locally; GitHub Actions runs it on Node 20 for every push.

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

## Sensitive-data review

Scanned: all 63 tracked files (excluding `package-lock.json` and PNGs), the whole session log, and all 16 commits of git history. Patterns checked: GitHub, AWS, Slack, OpenAI-style and Vercel tokens, private key blocks, JWTs, `password`/`secret`/`api key`/`token` assignments, email addresses, and references to private material (names of internal documents or people). Result: no matches. The only hits for "internal" were the function name `internalError`.

Redacted: every entry in `session-log.jsonl` contained the local project directory in its `cwd` field, which exposed the local Windows account name. All 29 occurrences were replaced with `<PROJECT_DIR>`, every line was re-parsed as valid JSON afterwards, and the capture script now applies the same redaction when it writes new entries. The session ID, timestamps and prompts were left as Kiro supplied them. Every redaction is listed in `docs/collaboration/REDACTIONS.md`. Limitation: six earlier commits still contain the original path in older versions of the log, because git history was not rewritten.

## Collaboration record completeness

- `docs/collaboration/session-log.jsonl`: raw hook payloads, prompts and turn-end markers only. Contains user prompts. Does not contain assistant replies.
- `docs/collaboration/history.md`: narrative written by the AI assistant, labeled as such.
- A full transcript with assistant replies is not in the repository.

## Visual check

Desktop (1440 px) and tablet (768 px) screenshots of the live site were captured with headless Edge and reviewed. The dashboard, metric cards, rail chart, filters and table rendered correctly at both widths, and the metric values matched the data (100 payments, $350,570.00 settled volume, 75.0% rate, 10 failed, 15 pending). The detail drawer, filter interactions and CSV download were not exercised, because the screenshots are static. Screenshots are in `docs/screenshots/`.

## Reported by the project owner (not run by the assistant)

After using the live site, the owner reported that the CSV export downloaded correctly for the Summit Credit Union scope (30 rows, expected headers), and that the detail drawer rendered correctly for a pending payment (PAY-0048) and a failed payment (PAY-0092), including the failure panel and the ordered timeline.

## Not verified

- Search, rail and status filters, and the Retry state, in a browser.
- The institution-name display in the detail drawer and the focus handling added in the last polish commits, in a browser.
- Keyboard-only use and screen-reader behavior (TC-026). No accessibility audit was done.
- Automated tests for loading, error and empty UI states, and for the 500 error path.
- Local `npm ci` from a clean checkout (covered only by the GitHub Actions run).
- A full export of the conversation including assistant replies.
