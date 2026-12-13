import { describe, it, expect } from "vitest";
import { explainFailure, isKnownErrorCode } from "@/lib/failure-rules";

const knownCodes = [
  "INSUFFICIENT_FUNDS",
  "INVALID_BENEFICIARY",
  "RAIL_UNAVAILABLE",
  "VALIDATION_FAILED",
  "DUPLICATE_REFERENCE",
  "PROCESSING_TIMEOUT",
  "UNKNOWN_ERROR",
];

describe("explainFailure - known codes", () => {
  knownCodes.forEach((code) => {
    it(`returns a valid explanation for ${code}`, () => {
      const result = explainFailure(code);
      expect(result.code).toBe(code);
      expect(result.title).toBeTruthy();
      expect(result.description).toBeTruthy();
      expect(result.recommendedAction).toBeTruthy();
    });
  });

  it("returns distinct explanations for all codes", () => {
    const titles = knownCodes.map((c) => explainFailure(c).title);
    const unique = new Set(titles);
    expect(unique.size).toBe(knownCodes.length);
  });
});

describe("explainFailure - unknown codes", () => {
  it("returns UNKNOWN_ERROR fallback for unrecognized code", () => {
    const result = explainFailure("SOME_FUTURE_CODE");
    expect(result.code).toBe("UNKNOWN_ERROR");
    expect(result.recommendedAction).toBeTruthy();
  });

  it("returns UNKNOWN_ERROR fallback for null", () => {
    const result = explainFailure(null);
    expect(result.code).toBe("UNKNOWN_ERROR");
  });

  it("does not invent a failure reason for unknown codes", () => {
    const result = explainFailure("MYSTERY_ERROR");
    expect(result.description).not.toContain("MYSTERY_ERROR");
  });
});

describe("isKnownErrorCode", () => {
  it("returns true for known codes", () => {
    expect(isKnownErrorCode("INSUFFICIENT_FUNDS")).toBe(true);
  });

  it("returns false for unknown codes", () => {
    expect(isKnownErrorCode("NOT_A_CODE")).toBe(false);
  });

  it("returns false for null", () => {
    expect(isKnownErrorCode(null)).toBe(false);
  });
});
