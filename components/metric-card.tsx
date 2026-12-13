interface Props {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}

export default function MetricCard({ label, value, sub, accent }: Props) {
  return (
    <div className="bg-[#0E0E3D] border border-[#1E1E5A] rounded-lg p-4 flex flex-col gap-1">
      <p className="text-[#94A3B8] text-xs font-medium uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-bold ${accent ? "text-[#F20D65]" : "text-white"}`}>{value}</p>
      {sub && <p className="text-[#94A3B8] text-xs">{sub}</p>}
    </div>
  );
}
