import type { ErrorCode, FailureExplanation } from "./types";

const FAILURE_REGISTRY: Record<ErrorCode, Omit<FailureExplanation, "code">> = {
  INSUFFICIENT_FUNDS: {
    title: "Insufficient available funds",
    description:
      "The receiving account did not have sufficient funds available at the time of processing.",
    recommendedAction:
      "Review available funds with the customer and follow your institution's exception procedure. Do not resubmit without confirming funds are available.",
  },
  INVALID_BENEFICIARY: {
    title: "Beneficiary validation failed",
    description:
      "The beneficiary account information provided failed validation checks during processing.",
    recommendedAction:
      "Verify the beneficiary name, account number, and routing information with the customer before resubmitting.",
  },
  RAIL_UNAVAILABLE: {
    title: "Payment rail unavailable",
    description:
      "The selected payment rail reported unavailability or a service interruption during processing.",
    recommendedAction:
      "Check the rail operator's status page for outage information. Confirm the original payment did not process before any resubmission, then retry once availability is confirmed or route via an alternative rail.",
  },
  VALIDATION_FAILED: {
    title: "Payment validation failed",
    description:
      "One or more required payment fields failed validation before the payment could be submitted.",
    recommendedAction:
      "Review all payment fields including amount, account numbers, and routing codes. Correct any errors, and confirm no earlier copy of this payment processed before resubmitting.",
  },
  DUPLICATE_REFERENCE: {
    title: "Duplicate reference detected",
    description:
      "A payment with the same reference identifier was already submitted and is being processed or has been settled.",
    recommendedAction:
      "Investigate the original transaction to confirm its final status before taking any further action. Do not resubmit without verifying the original did not settle.",
  },
  PROCESSING_TIMEOUT: {
    title: "Processing timeout",
    description:
      "The payment exceeded the expected processing response window. The final status has not been confirmed.",
    recommendedAction:
      "Do not assume the payment failed. Confirm the final status with the rail operator before retrying. Duplicate payment execution is a financial risk.",
  },
  UNKNOWN_ERROR: {
    title: "Unrecognized failure reason",
    description:
      "The failure reason recorded for this payment is not recognized by Optic by Nymbus.",
    recommendedAction:
      "Review the full audit timeline for any available detail. Escalate to senior operations or the rail operator with the payment ID and audit history.",
  },
};

export function explainFailure(code: string | null): FailureExplanation {
  if (!code) {
    return {
      code: "UNKNOWN_ERROR",
      ...FAILURE_REGISTRY.UNKNOWN_ERROR,
    };
  }

  const known = FAILURE_REGISTRY[code as ErrorCode];
  if (known) {
    return { code, ...known };
  }

  return {
    code: "UNKNOWN_ERROR",
    ...FAILURE_REGISTRY.UNKNOWN_ERROR,
  };
}

export function isKnownErrorCode(code: string | null): code is ErrorCode {
  if (!code) return false;
  return code in FAILURE_REGISTRY;
}
