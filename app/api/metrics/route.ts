import { NextRequest } from "next/server";
import { MetricsQuerySchema } from "@/lib/validation";
import { calculateMetrics } from "@/lib/metrics";
import { payments } from "@/lib/seed";
import { badRequest, internalError } from "@/lib/api-errors";

// Read per request. Without this, Next probes the handler at build time and the
// try/catch below reports its internal "dynamic usage" signal as a server error.
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const parsed = MetricsQuerySchema.safeParse(params);

    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "Invalid query");
    }

    const { tenantId } = parsed.data;
    const scoped =
      tenantId === "all"
        ? payments
        : payments.filter((p) => p.tenantId === tenantId);

    const metrics = calculateMetrics(scoped);
    return Response.json(metrics);
  } catch {
    return internalError("/api/metrics");
  }
}
