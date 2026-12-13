export type PaymentRail = "ACH" | "WIRE" | "RTP" | "FEDNOW";
export type PaymentStatus = "PENDING" | "SETTLED" | "FAILED";
export type InstitutionType = "BANK" | "CREDIT_UNION";

export type ErrorCode =
  | "INSUFFICIENT_FUNDS"
  | "INVALID_BENEFICIARY"
  | "RAIL_UNAVAILABLE"
  | "VALIDATION_FAILED"
  | "DUPLICATE_REFERENCE"
  | "PROCESSING_TIMEOUT"
  | "UNKNOWN_ERROR";

export type AuditEventType =
  | "INITIATED"
  | "VALIDATED"
  | "ROUTED"
  | "SUBMITTED"
  | "PENDING"
  | "SETTLED"
  | "FAILED";

export interface Tenant {
  tenantId: string;
  name: string;
  institutionType: InstitutionType;
}

export interface Payment {
  paymentId: string;
  tenantId: string;
  rail: PaymentRail;
  amountMinor: number;
  currency: "USD";
  status: PaymentStatus;
  counterpartyName: string;
  createdAt: string;
  updatedAt: string;
  errorCode: ErrorCode | null;
}

export interface AuditEvent {
  eventId: string;
  paymentId: string;
  eventType: AuditEventType;
  timestamp: string;
  source: string;
  message: string;
  errorCode?: ErrorCode;
}

export interface FailureExplanation {
  code: string;
  title: string;
  description: string;
  recommendedAction: string;
}

export interface Metrics {
  totalPayments: number;
  settledPayments: number;
  pendingPayments: number;
  failedPayments: number;
  settledVolumeMinor: number;
  settlementRate: number | null;
  currency: "USD";
}

export interface PaginatedPayments {
  data: Payment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface PaymentDetail {
  payment: Payment;
  auditEvents: AuditEvent[];
  failureExplanation: FailureExplanation | null;
}

export interface QueryParams {
  tenantId: string;
  rail?: string;
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}
