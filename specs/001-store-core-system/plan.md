# Implementation Plan: lepetitbazar — Store Management System

**Branch**: `001-store-core-system` | **Date**: 2026-03-28 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-store-core-system/spec.md`

## Summary

lepetitbazar is a Supabase-backed React SPA that gives a store Manager full control
over a physical multi-category retail store (products, categories, suppliers, orders,
staff), while providing Sellers a focused interface to process cash sales and track
their personal performance. Access is enforced at two layers: Supabase RLS (database)
and React Router guards (UI). The design language follows an ERP-style dark-sidebar /
light-content layout using the project's burgundy-based palette (#732635 / #f8f6f6 /
#1e1416). Currency is Tunisian Dinar (DT). Order cancellation is a manager-only action
that re-increments stock and marks the order "cancelled" without deleting it.

## Technical Context

**Language/Version**: JavaScript (ES2022) — React 18
**Primary Dependencies**: React 18, React Router v6, Zustand, Tailwind CSS v3,
Lucide React, Supabase JS SDK v2
**Storage**: Supabase PostgreSQL (tables + RLS) + Supabase Storage (product images)
**Testing**: None required
**Target Platform**: Web browser — desktop primary, mobile-responsive (min 375px)
**Project Type**: Web application (SPA, frontend-direct Supabase, no custom backend)
**Performance Goals**: Cart → confirm order < 60 s; Dashboard KPI load < 3 s;
stock update visible immediately after order confirmation
**Constraints**: Offline not supported; cash-only; single currency TND (DT);
≤ 10 concurrent users; RLS on every table; no hardcoded keys
**Scale/Scope**: ~2–15 users; 1 Manager, ≤ 14 Sellers; product catalog up to
several thousand SKUs

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|-----------|------|--------|
| I. Supabase-First | All DB via Supabase SDK; service files only, no inline queries | ✅ PASS |
| I. Supabase-First | Env vars only — `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` | ✅ PASS |
| II. RBAC — DB layer | Every table has RLS enabled; no table accessible without explicit policy | ✅ PASS |
| II. RBAC — App layer | `usePermission(permission)` hook used for all access checks | ✅ PASS |
| II. RBAC — App layer | `ProtectedRoute` component guards all role-gated routes | ✅ PASS |
| II. RBAC — Sellers | Sellers can never delete; RLS + UI both enforce this | ✅ PASS |
| III. Component Discipline | Feature-based folders under `src/features/`; no class components | ✅ PASS |
| III. Component Discipline | Zustand for global state; no Redux | ✅ PASS |
| III. Component Discipline | Loading + error states in every async component | ✅ PASS |
| IV. Design System | Tailwind theme tokens for `#732635 / #f8f6f6 / #1e1416`; no arbitrary colors | ✅ PASS |
| IV. Design System | Fixed dark sidebar + light content; tables as primary data pattern | ✅ PASS |
| V. Simplicity | No test infrastructure; no unnecessary dependencies | ✅ PASS |
| V. Simplicity | No custom backend; Supabase handles auth, DB, storage, and RPC | ✅ PASS |

**Post-Phase 1 re-check**: All gates pass after data model and contracts review.
Stock-decrement atomicity resolved via Supabase RPC (see research.md). No violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-store-core-system/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/
│   ├── schema.sql       # Supabase table definitions
│   ├── rls-policies.sql # Row-Level Security policies
│   └── services-api.md  # Service function contracts
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── features/
│   ├── auth/
│   │   ├── LoginPage.jsx
│   │   └── ForgotPasswordPage.jsx
│   ├── dashboard/
│   │   ├── DashboardPage.jsx
│   │   └── components/
│   │       ├── KpiCards.jsx
│   │       ├── LowStockAlerts.jsx
│   │       └── SellerPerformance.jsx
│   ├── products/
│   │   ├── ProductsPage.jsx
│   │   ├── ProductForm.jsx
│   │   └── components/
│   │       └── ProductRow.jsx
│   ├── categories/
│   │   ├── CategoriesPage.jsx
│   │   └── CategoryForm.jsx
│   ├── suppliers/
│   │   ├── SuppliersPage.jsx
│   │   └── SupplierForm.jsx
│   ├── orders/
│   │   ├── CartPage.jsx
│   │   ├── OrdersPage.jsx
│   │   └── OrderDetail.jsx
│   ├── sellers/
│   │   ├── SellersPage.jsx
│   │   └── SellerForm.jsx
│   ├── my-sales/
│   │   └── MySalesPage.jsx
│   ├── daily-income/
│   │   └── DailyIncomePage.jsx
│   └── daily-journal/
│       └── DailyJournalPage.jsx
├── services/
│   ├── auth.js
│   ├── products.js
│   ├── categories.js
│   ├── suppliers.js
│   ├── orders.js
│   └── sellers.js
├── hooks/
│   ├── useAuth.js
│   └── usePermission.js
├── components/
│   ├── layout/
│   │   ├── Layout.jsx
│   │   └── Sidebar.jsx
│   └── ui/
│       ├── ConfirmDialog.jsx
│       ├── EmptyState.jsx
│       ├── LoadingSpinner.jsx
│       ├── Notification.jsx
│       └── SearchBar.jsx
├── router/
│   ├── AppRouter.jsx
│   └── ProtectedRoute.jsx
├── store/
│   ├── authStore.js
│   └── cartStore.js
├── lib/
│   └── supabase.js
└── main.jsx

public/
.env
.env.example
tailwind.config.js
vite.config.js
package.json
```

**Structure Decision**: Single React SPA with no custom backend. All data access flows
through `src/services/` to Supabase. Feature-based folders per constitution Principle III.
Zustand stores for auth state (user profile, role, permissions) and cart state (line items,
totals, draft order in progress). No `tests/` directory (Principle V).
