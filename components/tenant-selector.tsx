"use client";

import type { Tenant } from "@/lib/types";

interface Props {
  tenants: Tenant[];
  value: string;
  onChange: (tenantId: string) => void;
}

export default function TenantSelector({ tenants, value, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="tenant-select" className="text-[#94A3B8] text-sm whitespace-nowrap">
        Institution
      </label>
      <select
        id="tenant-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-[#0E0E3D] border border-[#1E1E5A] text-white text-sm rounded px-3 py-1.5 focus:outline-none focus:border-[#F20D65] cursor-pointer"
      >
        <option value="all">All Institutions</option>
        {tenants.map((t) => (
          <option key={t.tenantId} value={t.tenantId}>
            {t.name}
          </option>
        ))}
      </select>
    </div>
  );
}
