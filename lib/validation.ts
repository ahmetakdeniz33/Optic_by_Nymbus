import { z } from "zod";

export const PaymentsQuerySchema = z.object({
  tenantId: z.string().min(1, "tenantId is required"),
  rail: z.enum(["ACH", "WIRE", "RTP", "FEDNOW", "all"]).optional().default("all"),
  status: z.enum(["PENDING", "SETTLED", "FAILED", "all"]).optional().default("all"),
  search: z.string().max(100).optional().default(""),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export const MetricsQuerySchema = z.object({
  tenantId: z.string().min(1, "tenantId is required"),
});

export const PaymentDetailQuerySchema = z.object({
  tenantId: z.string().min(1, "tenantId is required"),
});

export type PaymentsQuery = z.infer<typeof PaymentsQuerySchema>;
export type MetricsQuery = z.infer<typeof MetricsQuerySchema>;
