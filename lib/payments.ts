import { payments as allPayments } from "./seed";
import type { Payment, PaginatedPayments, QueryParams } from "./types";

export function queryPayments(params: QueryParams): PaginatedPayments {
  const {
    tenantId,
    rail = "all",
    status = "all",
    search = "",
    page = 1,
    limit = 20,
  } = params;

  let filtered = allPayments;

  if (tenantId !== "all") {
    filtered = filtered.filter((p) => p.tenantId === tenantId);
  }
  if (rail !== "all") {
    filtered = filtered.filter((p) => p.rail === rail);
  }
  if (status !== "all") {
    filtered = filtered.filter((p) => p.status === status);
  }
  if (search.trim()) {
    const term = search.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.paymentId.toLowerCase().includes(term) ||
        p.counterpartyName.toLowerCase().includes(term)
    );
  }

  filtered = [...filtered].sort((a, b) => {
    const diff =
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return diff !== 0 ? diff : b.paymentId.localeCompare(a.paymentId);
  });

  const total = filtered.length;
  const start = (page - 1) * limit;

  return {
    data: filtered.slice(start, start + limit),
    pagination: { page, limit, total },
  };
}

export function getPaymentById(
  paymentId: string,
  tenantId: string
): Payment | null {
  const payment = allPayments.find((p) => p.paymentId === paymentId);
  if (!payment) return null;
  if (tenantId !== "all" && payment.tenantId !== tenantId) return null;
  return payment;
}
