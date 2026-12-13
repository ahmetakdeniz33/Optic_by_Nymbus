import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PaymentLens | Payment Observability",
  description: "Multi-tenant, multi-rail payment observability and audit explorer. Synthetic data demonstration.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-[#2E2E4A] bg-[#1A1A2E] sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded bg-[#E91E8C] flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="3" fill="white" />
                  <path d="M8 1v2M8 13v2M1 8h2M13 8h2" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <span className="text-white font-semibold text-base tracking-tight">PaymentLens</span>
              <span className="text-[#94A3B8] text-xs">Payment Operations</span>
            </div>
            <span className="text-xs font-medium px-2 py-0.5 rounded border border-[#E91E8C]/40 text-[#E91E8C] bg-[#E91E8C]/10">
              SANDBOX
            </span>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </body>
    </html>
  );
}
