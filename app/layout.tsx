import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Optic by Nymbus | Multi-Tenant Payment Intelligence & Observability",
  description: "Multi-tenant payment intelligence and observability across ACH, Wire, RTP and FedNow. Sandbox demonstration using synthetic data.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-[#1E1E5A] bg-[#0E0E3D] sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded bg-[#F20D65] flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="3" fill="white" />
                  <path d="M8 1v2M8 13v2M1 8h2M13 8h2" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <span className="text-white font-semibold text-base tracking-tight">Optic by Nymbus</span>
              <span className="text-[#94A3B8] text-xs hidden md:inline">Multi-Tenant Payment Intelligence &amp; Observability</span>
            </div>
            <span className="text-xs font-medium px-2 py-0.5 rounded border border-[#F20D65]/40 text-[#F20D65] bg-[#F20D65]/10">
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
