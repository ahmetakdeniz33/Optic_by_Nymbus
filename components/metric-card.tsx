interface Props {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}

export default function MetricCard({ label, value, sub, accent }: Props) {
  return (
    <div className="bg-[#1A1A2E] border border-[#2E2E4A] rounded-lg p-4 flex flex-col gap-1">
      <p className="text-[#94A3B8] text-xs font-medium uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-bold ${accent ? "text-[#E91E8C]" : "text-white"}`}>{value}</p>
      {sub && <p className="text-[#94A3B8] text-xs">{sub}</p>}
    </div>
  );
}
