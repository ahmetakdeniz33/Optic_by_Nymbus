# Optic by Nymbus — Technical Steering

## Stack
- Next.js 14 App Router (no src/ directory)
- TypeScript strict mode
- Tailwind CSS with custom design tokens
- Recharts for rail activity visualization
- Zod for API input validation
- Vitest + React Testing Library for tests
- Synthetic JSON fixtures (no database)

## File structure
```
app/           Next.js App Router pages and API routes
components/    React components
lib/           Business logic, pure functions
data/          JSON seed files
tests/         Vitest test files
docs/          Documentation
.kiro/         Spec artifacts, steering, hooks
.github/       CI configuration
```

## Monetary values
Always store as integer cents (amountMinor). Never use floats for money.
Display: (amountMinor / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })

## Timestamps
Always UTC ISO 8601 strings. Display in local time with toLocaleString.

## TypeScript path alias
@/* maps to the project root (not src/).

## API conventions
- All routes read-only (GET only)
- Zod validates all query parameters
- Tenant scope enforced server-side on every request
- Standard error shape: { error: { code, message, requestId } }
- Never expose stack traces in responses

## Status values
Use uppercase strings: "PENDING" | "SETTLED" | "FAILED"

## Error codes
Synthetic app-level codes: INSUFFICIENT_FUNDS, INVALID_BENEFICIARY, RAIL_UNAVAILABLE, VALIDATION_FAILED, DUPLICATE_REFERENCE, PROCESSING_TIMEOUT, UNKNOWN_ERROR
