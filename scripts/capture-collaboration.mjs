// Kiro hook handler: appends the raw hook payload to docs/collaboration/session-log.jsonl.
//
// Kiro passes session context as JSON on stdin. This script stores it with a
// timestamp, so the log is a record of what Kiro reported, not a summary written
// by a model. The only change it makes is path redaction: the project directory
// and the user's home directory are replaced with <PROJECT_DIR> and <HOME> so the
// public log does not expose the local account name. See docs/collaboration/REDACTIONS.md.
//
// It prints nothing (stdout from some hooks is sent to the model) and always exits 0
// so a logging failure can never block development.
//
// Usage (from a hook): node scripts/capture-collaboration.mjs <TriggerName>
// Override the output file for testing with COLLAB_LOG_PATH.

import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import path from "node:path";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Replaces each path (plain, JSON-escaped and forward-slash forms, case-insensitive)
// in an already serialized JSON line. Project directory first, so it wins over home.
function redactPaths(line, replacements) {
  let out = line;
  for (const [needle, label] of replacements) {
    const variants = new Set([
      needle,
      JSON.stringify(needle).slice(1, -1),
      needle.replace(/\\/g, "/"),
    ]);
    for (const variant of variants) {
      out = out.replace(new RegExp(escapeRegex(variant), "gi"), label);
    }
  }
  return out;
}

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

  const line = redactPaths(
    JSON.stringify({ capturedAt: new Date().toISOString(), trigger, payload }),
    [
      [root, "<PROJECT_DIR>"],
      [homedir(), "<HOME>"],
    ]
  );

  mkdirSync(path.dirname(logPath), { recursive: true });
  appendFileSync(logPath, line + "\n");
} catch {
  // Never fail the hook.
}

process.exit(0);
