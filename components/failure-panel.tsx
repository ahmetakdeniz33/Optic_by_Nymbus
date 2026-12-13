import type { FailureExplanation } from "@/lib/types";

export default function FailurePanel({ explanation }: { explanation: FailureExplanation }) {
  return (
    <div className="border border-red-700/50 rounded-lg bg-red-900/20 p-4" role="alert" aria-label="Failure explanation">
      <div className="flex items-center gap-2 mb-3">
        <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M12 3a9 9 0 110 18A9 9 0 0112 3z" />
        </svg>
        <h3 className="text-red-400 text-sm font-semibold">Payment Failed</h3>
        <span className="ml-auto font-mono text-xs px-2 py-0.5 rounded bg-red-900/50 text-red-300 border border-red-700/50">
          {explanation.code}
        </span>
      </div>
      <p className="text-sm font-medium text-white mb-1">{explanation.title}</p>
      <p className="text-xs text-[#94A3B8] mb-4">{explanation.description}</p>
      <div className="border-t border-red-700/30 pt-3">
        <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">Recommended Action</p>
        <p className="text-xs text-white">{explanation.recommendedAction}</p>
      </div>
    </div>
  );
}
