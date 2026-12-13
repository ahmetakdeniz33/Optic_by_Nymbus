import { describe, it, expect } from "vitest";
import { payments, auditEvents, tenants } from "@/lib/seed";
import { getAuditEvents } from "@/lib/audit";

const TERMINAL = ["SETTLED", "FAILED"];

describe("seed data integrity", () => {
  it("has the planned distribution of 100 payments", () => {
    const count = (s: string) => payments.filter((p) => p.status === s).length;
    expect(payments).toHaveLength(100);
    expect(count("SETTLED")).toBe(75);
    expect(count("PENDING")).toBe(15);
    expect(count("FAILED")).toBe(10);
  });

  it("covers all rails, tenants and error codes", () => {
    expect(new Set(payments.map((p) => p.rail))).toEqual(new Set(["ACH", "WIRE", "RTP", "FEDNOW"]));
    expect(new Set(payments.map((p) => p.tenantId))).toEqual(new Set(tenants.map((t) => t.tenantId)));
    const codes = new Set(payments.filter((p) => p.errorCode).map((p) => p.errorCode));
    expect(codes.size).toBe(7);
  });

  it("uses unique payment and event IDs", () => {
    expect(new Set(payments.map((p) => p.paymentId)).size).toBe(payments.length);
    expect(new Set(auditEvents.map((e) => e.eventId)).size).toBe(auditEvents.length);
  });

  it("has no orphan audit events", () => {
    const ids = new Set(payments.map((p) => p.paymentId));
    expect(auditEvents.every((e) => ids.has(e.paymentId))).toBe(true);
  });

  it("stores amounts as positive integer cents", () => {
    expect(payments.every((p) => Number.isInteger(p.amountMinor) && p.amountMinor > 0)).toBe(true);
  });

  it("only sets an error code on failed payments", () => {
    for (const p of payments) {
      expect(p.errorCode !== null).toBe(p.status === "FAILED");
    }
  });
});

describe("audit timeline agrees with payment status", () => {
  for (const payment of payments) {
    it(`${payment.paymentId} (${payment.status})`, () => {
      const events = getAuditEvents(payment.paymentId);
      expect(events.length).toBeGreaterThanOrEqual(4);

      // Starts with INITIATED at creation time
      expect(events[0].eventType).toBe("INITIATED");
      expect(events[0].timestamp).toBe(payment.createdAt);

      // Strictly chronological
      for (let i = 1; i < events.length; i++) {
        expect(Date.parse(events[i].timestamp)).toBeGreaterThan(Date.parse(events[i - 1].timestamp));
      }

      const last = events[events.length - 1];
      const terminalEvents = events.filter((e) => TERMINAL.includes(e.eventType));

      if (payment.status === "PENDING") {
        expect(terminalEvents).toHaveLength(0);
        expect(last.eventType).toBe("PENDING");
      } else {
        // Exactly one terminal event, it is last, and it matches the status
        expect(terminalEvents).toHaveLength(1);
        expect(last.eventType).toBe(payment.status);
        expect(last.timestamp).toBe(payment.updatedAt);
      }

      if (payment.status === "FAILED") {
        expect(last.errorCode).toBe(payment.errorCode);
      } else {
        expect(events.some((e) => e.errorCode)).toBe(false);
      }
    });
  }
});
