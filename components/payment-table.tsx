"use client";

import type { Payment } from "@/lib/types";
import StatusBadge from "./status-badge";
import FeedbackState from "./feedback-state";
import { formatCurrency, formatDateTime } from "@/lib/format";

const RAIL_BADGE: Record<string, string> = {
  ACH: "bg-[#E91E8C]/10 text-[#E91E8C] border border-[#E91E8C]/30",
  WIRE: "bg-purple-900/30 text-purple-400 border border-purple-700/30",
  RTP: "bg-sky-900/30 text-sky-400 border border-sky-700/30",
  FEDNOW: "bg-emerald-900/30 text-emerald-400 border border-emerald-700/30",
};

interface Props {
  payments: Payment[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  page: number;
  total: number;
  limit: number;
  onPage: (p: number) => void;
  loading?: boolean;
}

export default function PaymentTable({ payments, selectedId, onSelect, page, total, limit, onPage, loading }: Props) {
  if (loading) return <FeedbackState type="loading" />;
  if (payments.length === 0) return <FeedbackState type="empty" message="No payments match your current filters." />;

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-[#2E2E4A]">
        <table className="w-full text-sm" role="grid" aria-label="Payment transactions">
          <thead>
            <tr className="border-b border-[#2E2E4A] bg-[#252540]">
              {["Payment ID", "Rail", "Counterparty", "Amount", "Status", "Created"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-[#94A3B8] uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr
                key={p.paymentId}
                onClick={() => onSelect(p.paymentId)}
                className={`border-b border-[#2E2E4A] cursor-pointer transition-colors hover:bg-[#252540] ${selectedId === p.paymentId ? "bg-[#252540] border-l-2 border-l-[#E91E8C]" : ""}`}
                role="row"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && onSelect(p.paymentId)}
                aria-selected={selectedId === p.paymentId}
              >
                <td className="px-4 py-3 font-mono text-xs text-white">{p.paymentId}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded ${RAIL_BADGE[p.rail]}`}>{p.rail}</span>
                </td>
                <td className="px-4 py-3 text-white">{p.counterpartyName}</td>
                <td className="px-4 py-3 text-white font-medium tabular-nums">{formatCurrency(p.amountMinor)}</td>
                <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                <td className="px-4 py-3 text-[#94A3B8] text-xs">{formatDateTime(p.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 text-xs text-[#94A3B8]">
          <span>Showing {((page - 1) * limit) + 1}–{Math.min(page * limit, total)} of {total}</span>
          <div className="flex gap-1">
            <button onClick={() => onPage(page - 1)} disabled={page === 1} className="px-3 py-1 rounded border border-[#2E2E4A] hover:border-[#E91E8C] disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              Previous
            </button>
            <button onClick={() => onPage(page + 1)} disabled={page === totalPages} className="px-3 py-1 rounded border border-[#2E2E4A] hover:border-[#E91E8C] disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
