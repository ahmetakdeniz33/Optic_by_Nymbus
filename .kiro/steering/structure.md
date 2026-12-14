# Optic by Nymbus — Structure Steering

## Directory layout
```
optic-by-nymbus/
├── .kiro/
│   ├── specs/payment-observability/
│   │   ├── requirements.md
│   │   ├── design.md
│   │   └── tasks.md
│   ├── steering/
│   │   ├── product.md
│   │   ├── tech.md
│   │   └── structure.md
│   └── hooks/
├── app/
│   ├── api/
│   │   ├── health/route.ts
│   │   ├── tenants/route.ts
│   │   ├── metrics/route.ts
│   │   ├── payments/route.ts
│   │   └── payments/[id]/route.ts
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── dashboard.tsx
│   ├── metric-card.tsx
│   ├── rail-chart.tsx
│   ├── tenant-selector.tsx
│   ├── payment-filters.tsx
│   ├── payment-table.tsx
│   ├── payment-detail.tsx
│   ├── audit-timeline.tsx
│   ├── failure-panel.tsx
│   ├── status-badge.tsx
│   └── feedback-state.tsx
├── lib/
│   ├── types.ts
│   ├── seed.ts
│   ├── payments.ts
│   ├── metrics.ts
│   ├── audit.ts
│   ├── failure-rules.ts
│   ├── validation.ts
│   ├── format.ts
│   ├── export.ts
│   └── api-errors.ts
├── data/
│   ├── tenants.json
│   ├── payments.json
│   └── audit-events.json
├── tests/
│   ├── setup.ts
│   ├── metrics.test.ts
│   ├── payments.test.ts
│   ├── failure-rules.test.ts
│   └── export.test.ts
├── docs/
│   ├── decisions.md
│   └── collaboration/
├── .github/workflows/ci.yml
├── .gitignore
├── .nvmrc
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── vitest.config.ts
├── next.config.ts
└── README.md
```

## Naming conventions
- Component files: kebab-case (payment-table.tsx)
- Lib files: kebab-case (failure-rules.ts)
- Types: PascalCase interfaces, SCREAMING_SNAKE for string literal unions where appropriate
- API routes: Next.js App Router convention (route.ts inside named folders)
