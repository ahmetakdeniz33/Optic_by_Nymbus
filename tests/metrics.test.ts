import { describe, it, expect } from "vitest";
import { calculateMetrics } from "@/lib/metrics";
import { payments } from "@/lib/seed";
import type { Payment } from "@/lib/types";

describe("calculateMetrics", () => {
  it("calculates correct totals from the seed dataset", () => {
    const metrics = calculateMetrics(payments);
    expect(metrics.totalPayments).toBe(100);
    expect(metrics.settledPayments).toBe(75);
    expect(metrics.pendingPayments).toBe(15);
    expect(metrics.failedPayments).toBe(10);
  });

  it("calculates settlement rate correctly", () => {
    const metrics = calculateMetrics(payments);
    expect(metrics.settlementRate).toBeCloseTo(0.75);
  });

  it("calculates settled volume in minor units", () => {
    const metrics = calculateMetrics(payments);
    expect(metrics.settledVolumeMinor).toBeGreaterThan(0);
    expect(metrics.currency).toBe("USD");
  });

  it("returns null settlement rate for empty dataset", () => {
    const metrics = calculateMetrics([]);
    expect(metrics.totalPayments).toBe(0);
    expect(metrics.settledVolumeMinor).toBe(0);
    expect(metrics.settlementRate).toBeNull();
  });

  it("calculates correctly for a subset of payments", () => {
    const subset: Payment[] = [
      { paymentId: "T1", tenantId: "harbor-bank", rail: "ACH", amountMinor: 10000, currency: "USD", status: "SETTLED", counterpartyName: "Test A", createdAt: "2024-01-01T00:00:00Z", updatedAt: "2024-01-02T00:00:00Z", errorCode: null },
      { paymentId: "T2", tenantId: "harbor-bank", rail: "RTP", amountMinor: 20000, currency: "USD", status: "FAILED", counterpartyName: "Test B", createdAt: "2024-01-01T00:00:00Z", updatedAt: "2024-01-01T00:00:05Z", errorCode: "INSUFFICIENT_FUNDS" },
      { paymentId: "T3", tenantId: "harbor-bank", rail: "ACH", amountMinor: 15000, currency: "USD", status: "PENDING", counterpartyName: "Test C", createdAt: "2024-01-03T00:00:00Z", updatedAt: "2024-01-03T00:00:00Z", errorCode: null },
    ];
    const metrics = calculateMetrics(subset);
    expect(metrics.totalPayments).toBe(3);
    expect(metrics.settledPayments).toBe(1);
    expect(metrics.failedPayments).toBe(1);
    expect(metrics.pendingPayments).toBe(1);
    expect(metrics.settledVolumeMinor).toBe(10000);
    expect(metrics.settlementRate).toBeCloseTo(1 / 3);
  });
});
