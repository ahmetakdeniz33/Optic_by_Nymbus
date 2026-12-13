import { NextRequest } from "next/server";
import { PaymentsQuerySchema } from "@/lib/validation";
import { queryPayments } from "@/lib/payments";
import { badRequest, internalError } from "@/lib/api-errors";

export async function GET(req: NextRequest) {
  try {
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const parsed = PaymentsQuerySchema.safeParse(params);

    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "Invalid query");
    }

    const result = queryPayments(parsed.data);
    return Response.json(result);
  } catch {
    return internalError("/api/payments");
  }
}
