import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

export interface ApiError {
  error: {
    code: string;
    message: string;
    requestId: string;
  };
}

function makeError(code: string, message: string, requestId: string = randomUUID()): ApiError {
  return { error: { code, message, requestId } };
}

export function badRequest(message: string): NextResponse<ApiError> {
  return NextResponse.json(makeError("INVALID_QUERY", message), { status: 400 });
}

export function notFound(message = "Resource not found"): NextResponse<ApiError> {
  return NextResponse.json(makeError("NOT_FOUND", message), { status: 404 });
}

export function methodNotAllowed(): NextResponse<ApiError> {
  return NextResponse.json(
    makeError("METHOD_NOT_ALLOWED", "Only GET requests are supported"),
    { status: 405 }
  );
}

/**
 * Logs a sanitized server error and returns a generic 500.
 * The log line carries the same requestId as the response so an operator can
 * correlate them. It never includes stack traces, query values or payment data.
 */
export function internalError(route: string): NextResponse<ApiError> {
  const requestId = randomUUID();
  console.error(
    JSON.stringify({ level: "error", requestId, route, status: 500, errorCode: "INTERNAL_ERROR" })
  );
  return NextResponse.json(
    makeError("INTERNAL_ERROR", "An unexpected error occurred", requestId),
    { status: 500 }
  );
}
