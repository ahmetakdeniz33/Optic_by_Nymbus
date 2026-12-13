import type { Payment, Metrics } from "./types";

export function calculateMetrics(payments: Payment[]): Metrics {
  const total = payments.length;
  const settled = payments.filter((p) => p.status === "SETTLED");
  const pending = payments.filter((p) => p.status === "PENDING");
  const failed = payments.filter((p) => p.status === "FAILED");

  const settledVolumeMinor = settled.reduce(
    (sum, p) => sum + p.amountMinor,
    0
  );

  const settlementRate = total === 0 ? null : settled.length / total;

  return {
    totalPayments: total,
    settledPayments: settled.length,
    pendingPayments: pending.length,
    failedPayments: failed.length,
    settledVolumeMinor,
    settlementRate,
    currency: "USD",
  };
}
