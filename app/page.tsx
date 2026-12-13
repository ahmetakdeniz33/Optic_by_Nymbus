"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import type { Payment, Metrics, Tenant } from "@/lib/types";
import MetricCard from "@/components/metric-card";
import RailChart from "@/components/rail-chart";
import TenantSelector from "@/components/tenant-selector";
import PaymentFilters from "@/components/payment-filters";
import PaymentTable from "@/components/payment-table";
import PaymentDetailDrawer from "@/components/payment-detail";
import FeedbackState from "@/components/feedback-state";
import { formatCurrency } from "@/lib/format";
import { generateCsv, exportFilename } from "@/lib/export";

const LIMIT = 20;

export default function HomePage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [tenantId, setTenantId] = useState("all");
  const [rail, setRail] = useState("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [allPayments, setAllPayments] = useState<Payment[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [loadingMetrics, setLoadingMetrics] = useState(false);
  const [errorPayments, setErrorPayments] = useState(false);
  const [errorMetrics, setErrorMetrics] = useState(false);

  // Load tenants once
  useEffect(() => {
    fetch("/api/tenants")
      .then((r) => r.json())
      .then((d) => setTenants(d.data ?? []))
      .catch(() => {});
  }, []);

  // Load metrics when tenant changes
  useEffect(() => {
    setLoadingMetrics(true);
    setErrorMetrics(false);
    fetch(`/api/metrics?tenantId=${tenantId}`)
      .then((r) => r.ok ? r.json() : Promise.reject())
      .then(setMetrics)
      .catch(() => setErrorMetrics(true))
      .finally(() => setLoadingMetrics(false));
  }, [tenantId]);

  // Load payments when any filter changes
  useEffect(() => {
    setLoadingPayments(true);
    setErrorPayments(false);
    const params = new URLSearchParams({
      tenantId,
      rail,
      status,
      search,
      page: String(page),
      limit: String(LIMIT),
    });
    fetch(`/api/payments?${params}`)
      .then((r) => r.ok ? r.json() : Promise.reject())
      .then((d) => { setPayments(d.data ?? []); setTotal(d.pagination?.total ?? 0); })
      .catch(() => setErrorPayments(true))
      .finally(() => setLoadingPayments(false));
  }, [tenantId, rail, status, search, page]);

  // Load all payments for chart and export (no pagination)
  useEffect(() => {
    const params = new URLSearchParams({ tenantId, rail, status, search, page: "1", limit: "100" });
    fetch(`/api/payments?${params}`)
      .then((r) => r.json())
      .then((d) => setAllPayments(d.data ?? []))
      .catch(() => {});
  }, [tenantId, rail, status, search]);

  const handleTenantChange = useCallback((id: string) => {
    setTenantId(id);
    setSelectedId(null);
    setPage(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setRail("all");
    setStatus("all");
    setSearch("");
    setPage(1);
  }, []);

  const handleExport = useCallback(() => {
    const csv = generateCsv(allPayments);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = exportFilename();
    a.click();
    URL.revokeObjectURL(url);
  }, [allPayments]);

  const settlementRateDisplay = metrics?.settlementRate != null
    ? `${(metrics.settlementRate * 100).toFixed(1)}%`
    : "N/A";

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-white text-xl font-semibold">Payment Operations Center</h1>
          <p className="text-[#94A3B8] text-sm mt-0.5">Monitor activity and investigate payment exceptions</p>
        </div>
        <TenantSelector tenants={tenants} value={tenantId} onChange={handleTenantChange} />
      </div>

      {/* Metrics */}
      {errorMetrics ? (
        <FeedbackState type="error" message="Unable to load metrics" onRetry={() => setErrorMetrics(false)} />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard label="Total Payments" value={loadingMetrics ? "—" : String(metrics?.totalPayments ?? 0)} />
          <MetricCard label="Settled Volume" value={loadingMetrics ? "—" : formatCurrency(metrics?.settledVolumeMinor ?? 0)} accent />
          <MetricCard label="Settlement Rate" value={loadingMetrics ? "—" : settlementRateDisplay} sub={`${metrics?.settledPayments ?? 0} settled`} />
          <MetricCard label="Failed" value={loadingMetrics ? "—" : String(metrics?.failedPayments ?? 0)} sub={`${metrics?.pendingPayments ?? 0} pending`} />
        </div>
      )}

      {/* Rail chart */}
      <RailChart payments={allPayments} />

      {/* Transaction explorer */}
      <div className="space-y-3">
        <h2 className="text-white text-sm font-semibold uppercase tracking-wider">Transaction Explorer</h2>
        <PaymentFilters
          search={search}
          rail={rail}
          status={status}
          onSearch={(v) => { setSearch(v); setPage(1); }}
          onRail={(v) => { setRail(v); setPage(1); }}
          onStatus={(v) => { setStatus(v); setPage(1); }}
          onClear={handleClearFilters}
          resultCount={total}
          onExport={handleExport}
        />
        {errorPayments ? (
          <FeedbackState type="error" message="Unable to load payments" onRetry={() => setErrorPayments(false)} />
        ) : (
          <PaymentTable
            payments={payments}
            selectedId={selectedId}
            onSelect={setSelectedId}
            page={page}
            total={total}
            limit={LIMIT}
            onPage={setPage}
            loading={loadingPayments}
          />
        )}
      </div>

      {/* Detail drawer */}
      <PaymentDetailDrawer
        paymentId={selectedId}
        tenantId={tenantId}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
