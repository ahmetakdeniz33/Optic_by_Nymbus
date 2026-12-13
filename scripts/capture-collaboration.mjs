// Kiro hook handler: appends the raw hook payload to docs/collaboration/session-log.jsonl.
//
// Kiro passes session context as JSON on stdin. This script stores it unmodified
// with a timestamp, so the log is a record of what Kiro reported, not a summary
// written by a model. It prints nothing (stdout from some hooks is sent to the
// model) and always exits 0 so a logging failure can never block development.
//
// Usage (from a hook): node scripts/capture-collaboration.mjs <TriggerName>
// Override the output file for testing with COLLAB_LOG_PATH.

import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

try {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const logPath =
    process.env.COLLAB_LOG_PATH ?? path.join(root, "docs", "collaboration", "session-log.jsonl");
  const trigger = process.argv[2] ?? "unknown";

  let raw = "";
  try {
    raw = readFileSync(0, "utf8");
  } catch {
    // No stdin attached; record the trigger only.
  }

  let payload = null;
  if (raw.trim()) {
    try {
      payload = JSON.parse(raw);
    } catch {
      payload = { unparsed: raw };
    }
  }

  mkdirSync(path.dirname(logPath), { recursive: true });
  appendFileSync(
    logPath,
    JSON.stringify({ capturedAt: new Date().toISOString(), trigger, payload }) + "\n"
  );
} catch {
  // Never fail the hook.
}

process.exit(0);
