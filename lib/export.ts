import type { Payment } from "./types";
import { formatAmountDecimal } from "./format";

const CSV_HEADERS = [
  "Payment ID",
  "Tenant",
  "Rail",
  "Amount (USD)",
  "Counterparty",
  "Status",
  "Created At",
  "Updated At",
  "Error Code",
];

function escapeCell(value: string): string {
  // Prevent CSV injection by prefixing formula characters
  const dangerous = ["=", "+", "-", "@", "\t", "\r"];
  if (dangerous.some((c) => value.startsWith(c))) {
    value = "'" + value;
  }
  // Wrap in quotes if contains comma, quote, or newline
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function generateCsv(payments: Payment[]): string {
  const header = CSV_HEADERS.join(",");
  const rows = payments.map((p) =>
    [
      escapeCell(p.paymentId),
      escapeCell(p.tenantId),
      escapeCell(p.rail),
      formatAmountDecimal(p.amountMinor),
      escapeCell(p.counterpartyName),
      escapeCell(p.status),
      escapeCell(p.createdAt),
      escapeCell(p.updatedAt),
      escapeCell(p.errorCode ?? ""),
    ].join(",")
  );
  return [header, ...rows].join("\n");
}

export function exportFilename(): string {
  const ts = new Date()
    .toISOString()
    .slice(0, 16)
    .replace("T", "T")
    .replace(":", "-")
    .replace(":", "-");
  return `optic-by-nymbus-export-${ts}.csv`;
}
