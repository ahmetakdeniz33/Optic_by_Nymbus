# Redactions in the collaboration record

This file lists every change made to the collaboration material to remove local or sensitive details, so a reader can tell what is original and what was altered.

## What was redacted

| File | What | Replaced with | Count | When |
|---|---|---|---|---|
| `session-log.jsonl` | Local project directory in the `cwd` field of every hook payload (a Windows path containing the local account name) | `<PROJECT_DIR>` | 29 of 29 entries | 2026-12-14, one-off find and replace |
| `session-log.jsonl` | Any other path under the local user profile | `<HOME>` | 0 (none remained after the step above) | 2026-12-14 |

After redaction every line was re-parsed as JSON (29 lines, 0 failures) and the local account name no longer appears anywhere in the file. The unredacted original was kept outside the repository and is not published.

## Redaction applied automatically from now on

`scripts/capture-collaboration.mjs` now replaces the project directory and the user's home directory with `<PROJECT_DIR>` and `<HOME>` as it writes each entry (plain, JSON-escaped and forward-slash forms, case-insensitive). It was tested with four inputs: a payload with a lowercase drive letter, a prompt containing the home path, plain non-JSON text, and empty input. All came out redacted, and the local account name did not appear in any of the four outputs. This change affects only the logging script, not the application.

## Limitation: git history is not rewritten

The redaction applies to the current files only. Six earlier commits (`ec52c85`, `416ff4e`, `9db8c2f`, `ef1a8c7`, `91215b7`, `51f3a87`) contain earlier versions of `session-log.jsonl` that still include the original local path, and the repository is public. Removing it from history would require rewriting history and force-pushing, which was not done. The exposed value is a local Windows directory path that includes the account name. It is not a credential.

## What was deliberately not redacted

- Prompts and turn-end markers, exactly as Kiro supplied them.
- Timestamps and the Kiro session ID.
- The GitHub username `ahmetakdeniz33` and the name Ahmet Akdeniz, which are already public on the repository.
- Synthetic payment IDs, tenant names and counterparty names (fictional).

## Sensitive-data scan

All tracked files, the session log and all 16 commits that existed at the time of the scan were searched for access tokens, private keys, JWTs, password and API-key assignments, and email addresses. Nothing was found. Details are in `docs/test-results.md`.

## Conversation transcript

No transcript has been added to this repository yet. If one is added, every redaction applied to it will be listed in this file before it is committed.
