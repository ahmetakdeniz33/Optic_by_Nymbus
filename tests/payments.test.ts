import { describe, it, expect } from "vitest";
import { queryPayments, getPaymentById } from "@/lib/payments";

describe("queryPayments - tenant scope", () => {
  it("returns only payments for the selected tenant", () => {
    const result = queryPayments({ tenantId: "harbor-bank", limit: 100 });
    expect(result.data.every((p) => p.tenantId === "harbor-bank")).toBe(true);
    expect(result.data.length).toBeGreaterThan(0);
  });

  it("returns all payments when tenantId is all", () => {
    const result = queryPayments({ tenantId: "all", limit: 100 });
    expect(result.pagination.total).toBe(100);
  });
});

describe("queryPayments - filters", () => {
  it("filters by rail", () => {
    const result = queryPayments({ tenantId: "all", rail: "ACH", limit: 100 });
    expect(result.data.every((p) => p.rail === "ACH")).toBe(true);
    expect(result.data.length).toBeGreaterThan(0);
  });

  it("filters by status", () => {
    const result = queryPayments({ tenantId: "all", status: "FAILED", limit: 100 });
    expect(result.data.every((p) => p.status === "FAILED")).toBe(true);
    expect(result.data.length).toBe(10);
  });

  it("applies AND logic for combined filters", () => {
    const result = queryPayments({ tenantId: "harbor-bank", rail: "ACH", status: "SETTLED", limit: 100 });
    expect(result.data.every((p) => p.tenantId === "harbor-bank" && p.rail === "ACH" && p.status === "SETTLED")).toBe(true);
  });

  it("searches by payment ID case-insensitively", () => {
    const result = queryPayments({ tenantId: "all", search: "pay-0001", limit: 10 });
    expect(result.data.some((p) => p.paymentId === "PAY-0001")).toBe(true);
  });

  it("searches by counterparty name", () => {
    const result = queryPayments({ tenantId: "all", search: "greenfield", limit: 10 });
    expect(result.data.every((p) => p.counterpartyName.toLowerCase().includes("greenfield"))).toBe(true);
  });

  it("returns empty result for unmatched search", () => {
    const result = queryPayments({ tenantId: "all", search: "ZZZNOTFOUND", limit: 10 });
    expect(result.data.length).toBe(0);
    expect(result.pagination.total).toBe(0);
  });
});

describe("queryPayments - pagination", () => {
  it("returns correct page slice", () => {
    const page1 = queryPayments({ tenantId: "all", page: 1, limit: 10 });
    const page2 = queryPayments({ tenantId: "all", page: 2, limit: 10 });
    expect(page1.data.length).toBe(10);
    expect(page2.data.length).toBe(10);
    expect(page1.data[0].paymentId).not.toBe(page2.data[0].paymentId);
  });
});

describe("getPaymentById", () => {
  it("returns a payment for the correct tenant", () => {
    const p = getPaymentById("PAY-0001", "harbor-bank");
    expect(p).not.toBeNull();
    expect(p?.paymentId).toBe("PAY-0001");
  });

  it("returns null for wrong tenant (cross-tenant isolation)", () => {
    const p = getPaymentById("PAY-0001", "meridian-bank");
    expect(p).toBeNull();
  });

  it("returns null for non-existent payment", () => {
    const p = getPaymentById("PAY-9999", "harbor-bank");
    expect(p).toBeNull();
  });
});
