import type { AuditEvent } from "@/lib/types";
import { formatDateTime } from "@/lib/format";

const EVENT_COLORS: Record<string, string> = {
  INITIATED: "bg-[#F20D65]",
  VALIDATED: "bg-purple-500",
  ROUTED: "bg-sky-500",
  SUBMITTED: "bg-blue-500",
  PENDING: "bg-amber-500",
  SETTLED: "bg-emerald-500",
  FAILED: "bg-red-500",
};

export default function AuditTimeline({ events }: { events: AuditEvent[] }) {
  if (events.length === 0) {
    return <p className="text-[#94A3B8] text-sm">No audit events recorded.</p>;
  }

  return (
    <ol className="relative" aria-label="Audit timeline">
      {events.map((e, i) => (
        <li key={e.eventId} className="flex gap-4 pb-6 last:pb-0">
          <div className="flex flex-col items-center">
            <div className={`w-3 h-3 rounded-full mt-0.5 shrink-0 ${EVENT_COLORS[e.eventType] ?? "bg-[#94A3B8]"}`} aria-hidden="true" />
            {i < events.length - 1 && (
              <div className="w-px flex-1 bg-[#1E1E5A] mt-1" aria-hidden="true" />
            )}
          </div>
          <div className="flex-1 min-w-0 pb-1">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <span className="text-white text-sm font-medium">{e.eventType}</span>
              <time dateTime={e.timestamp} className="text-[#94A3B8] text-xs shrink-0">
                {formatDateTime(e.timestamp)}
              </time>
            </div>
            <p className="text-[#94A3B8] text-xs mt-0.5">{e.message}</p>
            <p className="text-[#1E1E5A] text-xs mt-0.5 font-mono">{e.source}</p>
            {e.errorCode && (
              <span className="mt-1 inline-block text-xs font-mono px-1.5 py-0.5 rounded bg-red-900/30 text-red-400 border border-red-700/30">
                {e.errorCode}
              </span>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
