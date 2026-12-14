"use client";

import { useEffect, useRef, useState } from "react";
import type { PaymentDetail, Tenant } from "@/lib/types";
import StatusBadge from "./status-badge";
import AuditTimeline from "./audit-timeline";
import FailurePanel from "./failure-panel";
import FeedbackState from "./feedback-state";
import { formatCurrency, formatDateTime } from "@/lib/format";

const RAIL_LABELS: Record<string, string> = {
  ACH: "ACH — Automated Clearing House",
  WIRE: "Wire — Fedwire",
  RTP: "RTP — Real-Time Payments",
  FEDNOW: "FedNow — Federal Reserve",
};

const PENDING_CONTEXT: Record<string, string> = {
  ACH: "This ACH payment has been submitted and is awaiting the next settlement batch. ACH payments typically settle within 1–2 business days.",
  WIRE: "This wire transfer is queued for processing. Wire transfers typically settle the same business day when submitted before the Fedwire cutoff.",
  RTP: "This RTP payment has been submitted to the receiving institution and is awaiting confirmation. RTP payments typically complete within seconds.",
  FEDNOW: "This FedNow payment is awaiting network confirmation. FedNow payments typically settle within seconds.",
};

interface Props {
  paymentId: string | null;
  tenantId: string;
  tenants: Tenant[];
  onClose: () => void;
}

export default function PaymentDetailDrawer({ paymentId, tenantId, tenants, onClose }: Props) {
  const [data, setData] = useState<PaymentDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!paymentId) {
      setData(null);
      setError(null);
      return;
    }
    let cancelled = false;
    setData(null);
    setLoading(true);
    setError(null);
    fetch(`/api/payments/${encodeURIComponent(paymentId)}?tenantId=${encodeURIComponent(tenantId)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: PaymentDetail) => {
        if (!cancelled) setData(d);
      })
      .catch(() => {
        if (!cancelled) setError("Unable to load payment details.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [paymentId, tenantId, reloadKey]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  // Move focus into the drawer when it opens and return it to the row that opened it.
  useEffect(() => {
    if (!paymentId) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => previous?.focus?.();
  }, [paymentId]);

  if (!paymentId) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} aria-hidden="true" />
      <aside
        className="fixed inset-y-0 right-0 w-full max-w-xl bg-[#0E0E3D] border-l border-[#1E1E5A] z-50 flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Payment detail"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1E1E5A] shrink-0">
          <div>
            <h2 className="text-white font-semibold text-sm font-mono">{paymentId}</h2>
            <p className="text-[#94A3B8] text-xs mt-0.5">Payment Detail</p>
          </div>
          <button
            onClick={onClose}
            className="text-[#94A3B8] hover:text-white p-1 rounded transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F20D65]"
            ref={closeRef}
            aria-label="Close payment detail"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {loading && <FeedbackState type="loading" />}
          {error && <FeedbackState type="error" message={error} onRetry={() => setReloadKey((k) => k + 1)} />}
          {data && (
            <>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <Field label="Status">
                  <StatusBadge status={data.payment.status} />
                </Field>
                <Field label="Rail">
                  <span className="text-white">{RAIL_LABELS[data.payment.rail] ?? data.payment.rail}</span>
                </Field>
                <Field label="Amount">
                  <span className="text-white font-semibold tabular-nums">{formatCurrency(data.payment.amountMinor)}</span>
                </Field>
                <Field label="Institution">
                  <span className="text-white">
                    {tenants.find((t) => t.tenantId === data.payment.tenantId)?.name ?? data.payment.tenantId}
                  </span>
                </Field>
                <Field label="Created">
                  <span className="text-white">{formatDateTime(data.payment.createdAt)}</span>
                </Field>
                <Field label="Updated">
                  <span className="text-white">{formatDateTime(data.payment.updatedAt)}</span>
                </Field>
                <Field label="Counterparty">
                  <span className="text-white">{data.payment.counterpartyName}</span>
                </Field>
                <Field label="Error Code">
                  <span className={data.payment.errorCode ? "text-[#FF91A9] font-mono" : "text-[#94A3B8]"}>
                    {data.payment.errorCode ?? "None"}
                  </span>
                </Field>
              </div>

              {data.payment.status === "PENDING" && (
                <div className="border border-amber-700/50 rounded-lg bg-amber-900/20 p-4">
                  <p className="text-amber-400 text-sm font-semibold mb-2">What happens next?</p>
                  <p className="text-xs text-[#94A3B8]">
                    {PENDING_CONTEXT[data.payment.rail] ?? "This payment is pending processing."}
                  </p>
                </div>
              )}

              {data.failureExplanation && <FailurePanel explanation={data.failureExplanation} />}

              <div>
                <h3 className="text-[#94A3B8] text-xs font-medium uppercase tracking-wider mb-3">Audit Timeline</h3>
                <AuditTimeline events={data.auditEvents} />
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[#94A3B8] uppercase tracking-wider text-xs mb-0.5">{label}</p>
      <div>{children}</div>
    </div>
  );
}
