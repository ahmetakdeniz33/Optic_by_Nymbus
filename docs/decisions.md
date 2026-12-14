# Optic by Nymbus — Architectural Decision Records

## ADR-001 — Build observability, not payment execution
**Decision:** Optic by Nymbus is read-only. It does not initiate, modify, retry, or execute payments.  
**Reason:** Lower risk, achievable scope, and directly addresses the core user problem (investigation) without introducing financial liability.

## ADR-002 — Next.js App Router for frontend and backend
**Decision:** Single Next.js application with both UI and API routes.  
**Reason:** Reduces infrastructure overhead. No separate backend service required. Vercel deployment is straightforward.

## ADR-003 — Synthetic JSON fixtures, no database
**Decision:** All data is stored in version-controlled JSON files loaded at module level.  
**Reason:** Reproducible, zero-infrastructure, deterministic for testing. Satisfies the assessment requirement for a runnable local application without external services.

## ADR-004 — Deterministic failure rules, no LLM
**Decision:** Failure explanations use a static registry keyed by error code.  
**Reason:** Predictable, testable, and financially responsible. An LLM could generate plausible but inaccurate financial explanations — unacceptable for an operations tool.

## ADR-005 — Integer monetary values (amountMinor)
**Decision:** All amounts stored as integer cents.  
**Reason:** Prevents floating-point rounding errors in financial calculations.

## ADR-006 — Server-side tenant scoping on every API request
**Decision:** Every API route validates tenantId and filters data server-side before returning results.  
**Reason:** Demonstrates correct service boundary pattern. A cross-tenant query returns 404, not data from another tenant.  
**Limitation:** Without authentication, tenantId is not verified against an identity. This is a logical separation, not production-grade security isolation. Documented in README.

## ADR-007 — No external API integration
**Decision:** Optic by Nymbus uses deterministic synthetic data only. No external APIs are integrated.  
**Reason:** The Nymbus assessment says "if it makes sense." For a synthetic data demonstration, connecting an external API (currency rates, bank holidays, etc.) would add infrastructure risk and network dependency without improving the core payment investigation workflow. The application is designed to run entirely locally without any API keys or external accounts.

## ADR-008 — Read-only endpoints (GET only)
**Decision:** No POST, PUT, PATCH, or DELETE routes.  
**Reason:** Prevents any possibility of accidental payment execution or data mutation.

## ADR-009 — Single Kiro spec
**Decision:** One spec covers the entire MVP: requirements.md, design.md, tasks.md.  
**Reason:** Keeps requirements, design, and tasks traceable to each other. The application is scoped to one feature set.

## ADR-010 — Zod for API input validation
**Decision:** All API query parameters are validated with Zod schemas before any business logic runs.  
**Reason:** Runtime type safety at the API boundary. Invalid inputs return 400 with a clear error message rather than causing unexpected behavior.
