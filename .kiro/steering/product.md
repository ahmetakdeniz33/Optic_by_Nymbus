# Optic by Nymbus — Product Steering

## Product identity
Optic by Nymbus is a read-only, multi-tenant, multi-rail payment observability and audit explorer built for financial institution operations teams.

## Primary user
Payment operations analyst investigating failed or delayed transactions.

## Core workflow
1. Select a financial institution (tenant)
2. Find a transaction by search or filter
3. Open the transaction detail
4. Read the chronological audit timeline
5. Read the failure explanation and recommended action

## Product constraints
- Synthetic data only — no real payments, no real customer data
- Read-only — no payment initiation, modification, retry, or execution
- Demonstration application — not production banking infrastructure
- No authentication required for MVP (documented limitation)

## Tenants
- Harbor Bank (bank)
- Summit Credit Union (credit_union)
- Meridian Bank (bank)

## Payment rails
ACH, Wire, RTP, FedNow

## Status values
PENDING, SETTLED, FAILED (simplified, not rail-specific)

## Design language
Dark premium fintech aesthetic using the Optic by Nymbus palette: midnight navy background #07072F, Optic pink accent #F20D65, white text, restrained color use.

## External API decision
No external API integrated. Optic by Nymbus uses deterministic synthetic data by design. An external API would add infrastructure risk and network dependency without improving the core payment investigation workflow. This decision is documented in ADR-007.
