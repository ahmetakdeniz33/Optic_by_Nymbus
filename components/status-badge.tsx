import type { PaymentStatus } from "@/lib/types";

const config: Record<PaymentStatus, { label: string; classes: string }> = {
  SETTLED: { label: "Settled", classes: "bg-emerald-900/50 text-emerald-400 border border-emerald-700/50" },
  PENDING: { label: "Pending", classes: "bg-amber-900/50 text-amber-400 border border-amber-700/50" },
  FAILED:  { label: "Failed",  classes: "bg-[#F20D65]/20 text-[#FF91A9] border border-[#F20D65]/40" },
};

export default function StatusBadge({ status }: { status: PaymentStatus }) {
  const { label, classes } = config[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${classes}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        status === "SETTLED" ? "bg-emerald-400" :
        status === "PENDING" ? "bg-amber-400" : "bg-red-400"
      }`} aria-hidden="true" />
      {label}
    </span>
  );
}
