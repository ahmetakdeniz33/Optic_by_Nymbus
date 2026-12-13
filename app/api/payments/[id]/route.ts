import { NextRequest } from "next/server";
import { PaymentDetailQuerySchema } from "@/lib/validation";
import { getPaymentById } from "@/lib/payments";
import { getAuditEvents } from "@/lib/audit";
import { explainFailure } from "@/lib/failure-rules";
import { badRequest, notFound, internalError } from "@/lib/api-errors";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const query = Object.fromEntries(req.nextUrl.searchParams);
    const parsed = PaymentDetailQuerySchema.safeParse(query);

    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "Invalid query");
    }

    const { tenantId } = parsed.data;
    const payment = getPaymentById(params.id, tenantId);

    if (!payment) {
      return notFound(`Payment ${params.id} not found within the requested tenant scope`);
    }

    const auditEvents = getAuditEvents(params.id);
    const failureExplanation =
      payment.status === "FAILED" ? explainFailure(payment.errorCode) : null;

    return Response.json({ payment, auditEvents, failureExplanation });
  } catch {
    return internalError("/api/payments/[id]");
  }
}
