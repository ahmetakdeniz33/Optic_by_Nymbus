"use client";

interface Props {
  type: "loading" | "error" | "empty";
  message?: string;
  onRetry?: () => void;
}

export default function FeedbackState({ type, message, onRetry }: Props) {
  if (type === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3" role="status" aria-label="Loading">
        <div className="w-8 h-8 border-2 border-[#1E1E5A] border-t-[#F20D65] rounded-full animate-spin" />
        <p className="text-[#94A3B8] text-sm">Loading...</p>
      </div>
    );
  }

  if (type === "error") {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4" role="alert">
        <div className="w-10 h-10 rounded-full bg-red-900/30 flex items-center justify-center">
          <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M12 3a9 9 0 110 18A9 9 0 0112 3z" />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-white text-sm font-medium">Something went wrong</p>
          <p className="text-[#94A3B8] text-xs mt-1">{message ?? "Unable to load data"}</p>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-4 py-2 text-sm bg-[#F20D65] text-white rounded hover:bg-[#A80050] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F20D65]"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="w-10 h-10 rounded-full bg-[#16164A] flex items-center justify-center">
        <svg className="w-5 h-5 text-[#94A3B8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m2 0a8 8 0 11-16 0 8 8 0 0116 0z" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-white text-sm font-medium">No results found</p>
        <p className="text-[#94A3B8] text-xs mt-1">{message ?? "Try adjusting your filters or search term"}</p>
      </div>
    </div>
  );
}
