"use client";

interface Props {
  search: string;
  rail: string;
  status: string;
  onSearch: (v: string) => void;
  onRail: (v: string) => void;
  onStatus: (v: string) => void;
  onClear: () => void;
  resultCount: number;
  onExport: () => void;
}

export default function PaymentFilters({
  search, rail, status, onSearch, onRail, onStatus, onClear, resultCount, onExport,
}: Props) {
  const hasFilters = search || rail !== "all" || status !== "all";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2 items-center">
        <input
          type="search"
          placeholder="Search by ID or counterparty..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          aria-label="Search payments"
          className="bg-[#1A1A2E] border border-[#2E2E4A] text-white text-sm rounded px-3 py-1.5 w-64 focus:outline-none focus:border-[#E91E8C] placeholder:text-[#94A3B8]"
        />
        <select
          value={rail}
          onChange={(e) => onRail(e.target.value)}
          aria-label="Filter by rail"
          className="bg-[#1A1A2E] border border-[#2E2E4A] text-white text-sm rounded px-3 py-1.5 focus:outline-none focus:border-[#E91E8C] cursor-pointer"
        >
          <option value="all">All Rails</option>
          <option value="ACH">ACH</option>
          <option value="WIRE">Wire</option>
          <option value="RTP">RTP</option>
          <option value="FEDNOW">FedNow</option>
        </select>
        <select
          value={status}
          onChange={(e) => onStatus(e.target.value)}
          aria-label="Filter by status"
          className="bg-[#1A1A2E] border border-[#2E2E4A] text-white text-sm rounded px-3 py-1.5 focus:outline-none focus:border-[#E91E8C] cursor-pointer"
        >
          <option value="all">All Statuses</option>
          <option value="SETTLED">Settled</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </select>
        {hasFilters && (
          <button
            onClick={onClear}
            className="text-xs text-[#94A3B8] hover:text-white px-2 py-1.5 rounded hover:bg-[#252540] transition-colors"
          >
            Clear filters
          </button>
        )}
        <div className="ml-auto">
          <button
            onClick={onExport}
            disabled={resultCount === 0}
            className="text-xs font-medium px-3 py-1.5 rounded border border-[#2E2E4A] text-[#94A3B8] hover:border-[#E91E8C] hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Export CSV ({resultCount})
          </button>
        </div>
      </div>
    </div>
  );
}
