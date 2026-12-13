import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

export interface ApiError {
  error: {
    code: string;
    message: string;
    requestId: string;
  };
}

function makeError(code: string, message: string): ApiError {
  return {
    error: {
      code,
      message,
      requestId: randomUUID(),
    },
  };
}

export function badRequest(message: string): NextResponse<ApiError> {
  return NextResponse.json(makeError("INVALID_QUERY", message), {
    status: 400,
  });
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

export function internalError(): NextResponse<ApiError> {
  return NextResponse.json(
    makeError("INTERNAL_ERROR", "An unexpected error occurred"),
    { status: 500 }
  );
}
