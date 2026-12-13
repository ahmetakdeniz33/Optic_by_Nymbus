import { auditEvents } from "./seed";
import type { AuditEvent } from "./types";

export function getAuditEvents(paymentId: string): AuditEvent[] {
  return auditEvents
    .filter((e) => e.paymentId === paymentId)
    .sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
}
