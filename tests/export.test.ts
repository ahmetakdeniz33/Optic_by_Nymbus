import { describe, it, expect } from "vitest";
import { generateCsv, exportFilename } from "@/lib/export";
import type { Payment } from "@/lib/types";

const mockPayment: Payment = {
  paymentId: "PAY-0001",
  tenantId: "harbor-bank",
  rail: "ACH",
  amountMinor: 125050,
  currency: "USD",
  status: "SETTLED",
  counterpartyName: "Greenfield Supplies LLC",
  createdAt: "2024-01-15T10:30:00Z",
  updatedAt: "2024-01-16T07:00:00Z",
  errorCode: null,
};

describe("generateCsv", () => {
  it("produces the correct header row", () => {
    const csv = generateCsv([mockPayment]);
    const header = csv.split("\n")[0];
    expect(header).toBe("Payment ID,Tenant,Rail,Amount (USD),Counterparty,Status,Created At,Updated At,Error Code");
  });

  it("produces one data row per payment", () => {
    const csv = generateCsv([mockPayment, mockPayment]);
    expect(csv.split("\n").length).toBe(3); // header + 2 rows
  });

  it("formats amount as plain decimal without currency symbol", () => {
    const csv = generateCsv([mockPayment]);
    expect(csv).toContain("1250.50");
    expect(csv).not.toContain("$");
  });

  it("outputs empty error code as empty string", () => {
    const csv = generateCsv([mockPayment]);
    const row = csv.split("\n")[1];
    expect(row.endsWith(",")).toBe(true);
  });

  it("produces just a header for empty array", () => {
    const csv = generateCsv([]);
    expect(csv.split("\n").length).toBe(1);
  });

  it("escapes counterparty names with commas", () => {
    const p = { ...mockPayment, counterpartyName: "Smith, Jones & Co" };
    const csv = generateCsv([p]);
    expect(csv).toContain('"Smith, Jones & Co"');
  });

  it("prevents CSV injection by prefixing formula characters", () => {
    const p = { ...mockPayment, counterpartyName: "=SUM(A1:A10)" };
    const csv = generateCsv([p]);
    const dataRow = csv.split("\n")[1];
    expect(dataRow).not.toMatch(/(?<!['])=SUM/);
    expect(dataRow).toContain("'=SUM");
  });
});

describe("exportFilename", () => {
  it("matches the expected pattern", () => {
    expect(exportFilename()).toMatch(
      /^optic-by-nymbus-export-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}\.csv$/
    );
  });
});
