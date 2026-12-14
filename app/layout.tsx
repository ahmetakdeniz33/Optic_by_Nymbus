import type { Metadata } from "next";
import Image from "next/image";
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
              <Image src="/optic-logo.png" alt="Optic by Nymbus" width={2172} height={724} priority unoptimized className="h-8 sm:h-9 w-auto" />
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
