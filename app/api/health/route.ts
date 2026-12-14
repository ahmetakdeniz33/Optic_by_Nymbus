import { NextResponse } from "next/server";
import { payments, auditEvents, tenants } from "@/lib/seed";

export async function GET() {
  const dataOk =
    payments.length > 0 && auditEvents.length > 0 && tenants.length > 0;
  return NextResponse.json({
    status: dataOk ? "ok" : "degraded",
    service: "optic-by-nymbus",
    version: "1.0.0",
    data: {
      payments: payments.length,
      auditEvents: auditEvents.length,
      tenants: tenants.length,
    },
  });
}
