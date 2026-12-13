// Deterministic audit event generator.
//
// Reads data/payments.json and rebuilds data/audit-events.json so that every
// payment has a lifecycle that agrees with its status, error code and
// timestamps. Pending payments get their updatedAt aligned to their last event.
//
// Usage: npm run seed:audit

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const paymentsPath = path.join(root, "data", "payments.json");
const eventsPath = path.join(root, "data", "audit-events.json");

const payments = JSON.parse(readFileSync(paymentsPath, "utf8"));

const RAIL_NAME = { ACH: "ACH", WIRE: "Fedwire", RTP: "RTP", FEDNOW: "FedNow" };

const PENDING_MESSAGE = {
  ACH: "Payment submitted and awaiting the next ACH settlement window.",
  WIRE: "Wire transfer queued and awaiting Fedwire confirmation.",
  RTP: "RTP payment sent and awaiting confirmation from the receiving institution.",
  FEDNOW: "FedNow payment sent and awaiting network confirmation.",
};

const SETTLED_MESSAGE = {
  ACH: "ACH payment settled to receiving account.",
  WIRE: "Wire transfer settled to receiving account.",
  RTP: "RTP payment settled to receiving account.",
  FEDNOW: "FedNow payment settled to receiving account.",
};

const FAILURE = {
  INSUFFICIENT_FUNDS: {
    source: "RAIL_PROCESSOR",
    message: "Payment returned by the receiving institution: insufficient funds.",
  },
  INVALID_BENEFICIARY: {
    source: "RAIL_PROCESSOR",
    message: "Payment rejected: beneficiary account information failed validation.",
  },
  RAIL_UNAVAILABLE: {
    source: "RAIL_PROCESSOR",
    message: "Payment failed: the payment network reported service unavailability.",
  },
  VALIDATION_FAILED: {
    source: "VALIDATION_SERVICE",
    message: "Payment rejected: required payment fields failed validation.",
  },
  DUPLICATE_REFERENCE: {
    source: "VALIDATION_SERVICE",
    message: "Payment rejected: a payment with the same reference identifier already exists.",
  },
  PROCESSING_TIMEOUT: {
    source: "RAIL_PROCESSOR",
    message: "Processing exceeded the expected response window. Final status is unconfirmed.",
  },
  UNKNOWN_ERROR: {
    source: "RAIL_PROCESSOR",
    message: "Payment failed with an unrecognized response from the receiving institution.",
  },
};

const iso = (ms) => new Date(ms).toISOString().replace(".000Z", "Z");

function buildEvents(payment) {
  const t0 = Date.parse(payment.createdAt);
  const instant = payment.rail === "RTP" || payment.rail === "FEDNOW";
  const rail = RAIL_NAME[payment.rail];
  const steps = [];
  const add = (eventType, ms, source, message, errorCode) =>
    steps.push({ eventType, ms, source, message, errorCode });

  add("INITIATED", t0, "PAYMENT_GATEWAY", `${rail} payment request received from originating system.`);
  add("VALIDATED", t0 + (instant ? 1000 : 4000), "VALIDATION_SERVICE", "Payment fields and account information validated.");
  add("ROUTED", t0 + (instant ? 2000 : 10000), "ROUTING_ENGINE", `Payment routed to ${rail} network.`);

  if (payment.status === "PENDING") {
    const pendingAt = t0 + (instant ? 4000 : 15000);
    add("PENDING", pendingAt, "RAIL_PROCESSOR", PENDING_MESSAGE[payment.rail]);
    payment.updatedAt = iso(pendingAt);
  } else {
    const updatedMs = Date.parse(payment.updatedAt);
    if (!instant) {
      const half = Math.floor((updatedMs - t0) / 2000) * 1000;
      const submittedAt = t0 + Math.min(4 * 3600 * 1000, half);
      add("SUBMITTED", submittedAt, "RAIL_PROCESSOR", `Payment submitted to the ${rail} operator.`);
    }
    if (payment.status === "SETTLED") {
      add("SETTLED", updatedMs, "SETTLEMENT_ENGINE", SETTLED_MESSAGE[payment.rail]);
    } else {
      const failure = FAILURE[payment.errorCode];
      if (!failure) throw new Error(`${payment.paymentId}: unknown error code ${payment.errorCode}`);
      add("FAILED", updatedMs, failure.source, failure.message, payment.errorCode);
    }
  }

  for (let i = 1; i < steps.length; i++) {
    if (steps[i].ms <= steps[i - 1].ms) {
      throw new Error(`${payment.paymentId}: event ${steps[i].eventType} is not after ${steps[i - 1].eventType}`);
    }
  }

  return steps.map((s, i) => ({
    eventId: `EVT-${payment.paymentId}-${String(i + 1).padStart(3, "0")}`,
    paymentId: payment.paymentId,
    eventType: s.eventType,
    timestamp: iso(s.ms),
    source: s.source,
    message: s.message,
    errorCode: s.errorCode,
  }));
}

const events = payments.flatMap(buildEvents);

const toLines = (items) => "[\n" + items.map((i) => "  " + JSON.stringify(i)).join(",\n") + "\n]\n";

writeFileSync(eventsPath, toLines(events));
writeFileSync(paymentsPath, toLines(payments));

console.log(`Generated ${events.length} audit events for ${payments.length} payments.`);
