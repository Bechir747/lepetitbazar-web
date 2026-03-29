# Implementation Plan: Dashboard Analytics for Store Manager

**Branch**: `004-dashboard-analytics` | **Date**: 2026-03-28 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/004-dashboard-analytics/spec.md`

## Summary

Comprehensive manager dashboard with KPI cards, sales trend charts, category performance visualization, top products ranking, and low stock alerts. Built with PrimeReact components for UI and Chart.js for data visualization, fetching aggregated data from Supabase via service layer.

## Technical Context

**Language/Version**: JavaScript (ES2022) — React 18
**Primary Dependencies**: PrimeReact (UI components), Chart.js + react-chartjs-2 (charts), React Router v6, Zustand (authStore), Supabase client SDK v2
**Storage**: Supabase PostgreSQL — existing `orders`, `order_items`, `products` tables; no new tables required
**Testing**: None required (Constitution Principle V)
**Target Platform**: Web SPA — desktop (≥1024px) and mobile responsive (375px+)
**Project Type**: React SPA dashboard feature
**Performance Goals**: Dashboard loads within 3 seconds (SC-001); all queries complete in <500ms for typical store data (<10,000 orders)
**Constraints**: No new npm dependencies beyond PrimeReact and Chart.js; existing color palette must be used; manager-only access via RBAC
**Scale/Scope**: Single dashboard page (`/dashboard`) with 5 sections: KPIs, sales trends, category performance, top products, low stock alerts

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Supabase-First Architecture | ✅ PASS | All data fetched via Supabase client in service layer (`src/services/dashboard.js`); no custom API layer |
| II. Role-Based Access Control (RBAC) | ✅ PASS | Dashboard route guarded for manager role only; RLS policies on orders/products enforce data access at database level |
| III. Component & Service Discipline | ✅ PASS | Dashboard data aggregation in service layer; PrimeReact components are UI-only; functional components with hooks |
| IV. Design System Compliance | ⚠️ REVIEW | PrimeReact components must be themed to match existing color palette (#732635 primary, #f8f6f6 light bg, #1e1416 dark bg); Chart.js colors must use palette |
| V. Simplicity & Shippability | ✅ PASS | No over-engineering — single dashboard page; no real-time updates (page-load only); no custom date picker (predefined periods only) |

**Gate result**: ✅ All gates pass with styling notes — implementation may proceed.

## Project Structure

### Documentation (this feature)

```text
specs/004-dashboard-analytics/
├── plan.md          ✅ This file
├── research.md      ✅ Phase 0 output
├── data-model.md    ✅ Phase 1 output
├── quickstart.md    ✅ Phase 1 output
└── contracts/       (N/A — no external API contracts)
```

### Source Code — Files Changed/Created

```text
src/
├── services/
│   └── dashboard.js           ← NEW: Dashboard data aggregation queries
├── features/
│   └── dashboard/
│       ├── DashboardPage.jsx  ← MODIFIED: Main dashboard with all sections
│       ├── KpiCard.jsx        ← NEW: Reusable KPI display component
│       ├── SalesTrendChart.jsx ← NEW: Chart.js line/bar chart
│       ├── CategoryChart.jsx   ← NEW: Chart.js pie/doughnut chart
│       └── TopProductsTable.jsx ← NEW: PrimeReact table for top products
├── lib/
│   └── supabase.js            (no change)
└── App.jsx or routes          ← Verify /dashboard route exists and is guarded
```

**Structure Decision**: Single project structure. Feature-based organization under `src/features/dashboard/`.

## Complexity Tracking

No constitution violations. PrimeReact styling requires theme customization to match existing design system (IV).

---

## Phase 0: Research

### Decision 1: PrimeReact Component Selection

**Decision**: Use PrimeReact's `Card`, `Table`, `Panel`, and `Dropdown` components for dashboard layout. Chart.js via `react-chartjs-2` wrapper for all charts.

**Rationale**: PrimeReact provides polished, accessible components that reduce custom CSS. Chart.js is industry-standard for React dashboards with excellent documentation.

**Alternatives considered**:
- **Recharts**: Simpler API but less customization. Rejected — Chart.js has better PrimeReact ecosystem integration.
- **Custom Tailwind charts**: More control but time-consuming. Rejected — violates Principle V (simplicity).

### Decision 2: Dashboard Data Aggregation

**Decision**: Create `src/services/dashboard.js` with Supabase queries for KPIs, trends, categories, top products, and low stock. All aggregation done in PostgreSQL via Supabase.

**Rationale**: Database-level aggregation is more efficient than fetching raw data and computing in JavaScript. Supabase supports complex queries with grouping and date functions.

**Alternatives considered**:
- **Supabase RPC functions**: Create PostgreSQL functions for complex aggregations. Rejected — adds migration complexity; queries are simple enough for client-side Supabase calls.
- **Edge functions**: Server-side aggregation. Rejected — over-engineering; violates Principle I (Supabase-first).

### Decision 3: Chart Color Palette Mapping

**Decision**: Map existing color palette to Chart.js datasets:
- Primary (#732635) → Main data series
- Background light (#f8f6f6) → Chart background
- Gray tones → Grid lines, labels

**Rationale**: Maintains design system compliance (Principle IV) while leveraging Chart.js customization.

---

## Phase 1: Design & Contracts

### Data Model

No new database tables. Existing schema supports all dashboard queries:

**Entities Queried**:
- **orders**: `id`, `seller_id`, `status`, `total_amount`, `created_at` (for sales metrics)
- **order_items**: `product_id`, `quantity`, `unit_price`, `cost_price` (for product-level analytics)
- **products**: `id`, `name`, `category_id`, `stock_quantity`, `low_stock_threshold` (for inventory alerts)
- **categories**: `id`, `name` (for category breakdown)

**Derived Metrics**:
- **Today's Sales**: `COUNT(orders)` WHERE `DATE(created_at) = CURRENT_DATE` AND `status != 'cancelled'`
- **Today's Revenue**: `SUM(total_amount)` same filters
- **Low Stock Count**: `COUNT(products)` WHERE `stock_quantity < low_stock_threshold`
- **Sales Trend**: Daily aggregation over past N days
- **Category Performance**: Revenue grouped by `category_id`
- **Top Products**: Products ordered by `SUM(quantity)` or `SUM(revenue)`

### Interface Contracts

N/A — Dashboard is internal UI feature with no external API contracts.

### Agent Context Update

Run `.specify/scripts/powershell/update-agent-context.ps1 -AgentType qwen` to add:
- PrimeReact (UI component library)
- Chart.js + react-chartjs-2 (data visualization)

---

## Constitution Check (Post-Design)

Re-evaluating after design decisions:

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Supabase-First | ✅ PASS | Confirmed — all data via `src/services/dashboard.js` |
| II. RBAC | ✅ PASS | Dashboard route guarded for managers; RLS on orders table |
| III. Component & Service | ✅ PASS | Service layer for data, PrimeReact for UI, functional components |
| IV. Design System | ✅ PASS | PrimeReact themed to existing palette; Chart.js colors mapped |
| V. Simplicity | ✅ PASS | No real-time, no custom date picker, single page |

**Final Gate result**: ✅ All gates pass — ready for task generation.
