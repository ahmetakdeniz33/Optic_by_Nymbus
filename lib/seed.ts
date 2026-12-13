import tenantsData from "../data/tenants.json";
import paymentsData from "../data/payments.json";
import auditEventsData from "../data/audit-events.json";
import type { Tenant, Payment, AuditEvent } from "./types";

export const tenants: Tenant[] = tenantsData as Tenant[];
export const payments: Payment[] = paymentsData as Payment[];
export const auditEvents: AuditEvent[] = auditEventsData as AuditEvent[];
