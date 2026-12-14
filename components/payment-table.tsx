"use client";

import type { Payment } from "@/lib/types";
import StatusBadge from "./status-badge";
import FeedbackState from "./feedback-state";
import { formatCurrency, formatDateTime } from "@/lib/format";

const RAIL_BADGE: Record<string, string> = {
  ACH: "bg-slate-700/40 text-slate-200 border border-slate-500/40",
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
      <div className="overflow-x-auto rounded-lg border border-[#1E1E5A]">
        <table className="w-full text-sm" aria-label="Payment transactions">
          <thead>
            <tr className="border-b border-[#1E1E5A] bg-[#16164A]">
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
                className={`border-b border-[#1E1E5A] cursor-pointer transition-colors hover:bg-[#16164A] ${selectedId === p.paymentId ? "bg-[#16164A] border-l-2 border-l-[#F20D65]" : ""}`}
               tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(p.paymentId);
                  }
                }}
                aria-current={selectedId === p.paymentId ? "true" : undefined}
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
            <button onClick={() => onPage(page - 1)} disabled={page === 1} className="px-3 py-1 rounded border border-[#1E1E5A] hover:border-[#F20D65] disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              Previous
            </button>
            <button onClick={() => onPage(page + 1)} disabled={page === totalPages} className="px-3 py-1 rounded border border-[#1E1E5A] hover:border-[#F20D65] disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
