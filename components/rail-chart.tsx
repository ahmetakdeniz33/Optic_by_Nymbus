"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { Payment } from "@/lib/types";

const RAIL_COLORS: Record<string, string> = {
  ACH: "#E91E8C",
  WIRE: "#7C3AED",
  RTP: "#0EA5E9",
  FEDNOW: "#10B981",
};

interface Props {
  payments: Payment[];
}

export default function RailChart({ payments }: Props) {
  const rails = ["ACH", "WIRE", "RTP", "FEDNOW"];
  const data = rails.map((rail) => ({
    rail,
    settled: payments.filter((p) => p.rail === rail && p.status === "SETTLED").length,
    pending: payments.filter((p) => p.rail === rail && p.status === "PENDING").length,
    failed: payments.filter((p) => p.rail === rail && p.status === "FAILED").length,
  }));

  return (
    <div className="bg-[#1A1A2E] border border-[#2E2E4A] rounded-lg p-4">
      <h2 className="text-[#94A3B8] text-xs font-medium uppercase tracking-wider mb-4">
        Payment Activity by Rail
      </h2>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} barSize={16} barCategoryGap="30%">
          <XAxis dataKey="rail" tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ backgroundColor: "#252540", border: "1px solid #2E2E4A", borderRadius: 6, color: "#fff", fontSize: 12 }}
            cursor={{ fill: "#2E2E4A" }}
          />
          <Bar dataKey="settled" name="Settled" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} />
          <Bar dataKey="pending" name="Pending" stackId="a" fill="#F59E0B" />
          <Bar dataKey="failed" name="Failed" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <div className="flex gap-4 mt-3 justify-center">
        {["Settled", "Pending", "Failed"].map((s) => (
          <div key={s} className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <span className={`w-2 h-2 rounded-sm ${s === "Settled" ? "bg-emerald-500" : s === "Pending" ? "bg-amber-500" : "bg-red-500"}`} />
            {s}
          </div>
        ))}
      </div>
    </div>
  );
}
