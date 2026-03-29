# Tasks: Dashboard Analytics for Store Manager

**Input**: Design documents from `/specs/004-dashboard-analytics/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Tests**: None required (Constitution Principle V — no testing for this project)

**Organization**: Tasks grouped by user story. Phase 1 (Setup) and Phase 2 (Service Layer) are foundational prerequisites that block all user stories.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4, US5)
- File paths: `src/services/dashboard.js`, `src/features/dashboard/`

---

## Phase 1: Setup — Install Dependencies

**Purpose**: Install PrimeReact and Chart.js libraries

**⚠️ CRITICAL**: This phase MUST complete before any UI components can be built

- [X] T001 Run `npm install primereact primeicons chart.js react-chartjs-2` to install all required dependencies
- [X] T002 Import PrimeReact CSS in `src/main.jsx` or `src/App.jsx`: `import 'primereact/resources/themes/lara-light-indigo/theme.css'` and `import 'primereact/resources/primereact.min.css'`
- [X] T003 Import PrimeIcons CSS: `import 'primeicons/primeicons.css'`
- [X] T004 Configure Chart.js defaults in `src/lib/chartDefaults.js` with brand colors (#732635 primary, #f8f6f6 background, #6b7280 text)

**Checkpoint**: Dependencies installed and configured ✅

---

## Phase 2: Service Layer — Dashboard Data Aggregation (Blocking Prerequisites)

**Purpose**: Create `src/services/dashboard.js` with all data queries

**⚠️ CRITICAL**: This phase MUST complete before any UI components can fetch data

- [X] T005 [P] Create `src/services/dashboard.js` file with Supabase client import
- [X] T006 [P] Add `getDashboardKPIs()` function in `src/services/dashboard.js` that returns:
  - `todaySalesCount`: COUNT(orders) for today where status != 'cancelled'
  - `todayRevenue`: SUM(total_amount) for today
  - `lowStockCount`: COUNT(products) where stock_quantity < low_stock_threshold
  - `totalProducts`: COUNT(products)
- [X] T007 [P] Add `getSalesTrend(days = 7)` function in `src/services/dashboard.js` that returns array of `{date, revenue, orderCount}` for past N days
- [X] T008 [P] Add `getCategoryPerformance()` function in `src/services/dashboard.js` that returns array of `{categoryId, categoryName, revenue, percentage}` for current month
- [X] T009 [P] Add `getTopProducts(limit = 10)` function in `src/services/dashboard.js` that returns array of `{productId, productName, unitsSold, revenue}` sorted by units sold
- [X] T010 [P] Add `getLowStockProducts()` function in `src/services/dashboard.js` that returns array of `{productId, productName, stockQuantity, threshold, shortage}` sorted by shortage DESC

**Checkpoint**: Service layer ready — all dashboard data queries available ✅

---

## Phase 3: User Story 1 — View Key Performance Metrics (Priority: P1) 🎯 MVP

**Goal**: Display 4 KPI cards showing today's sales, revenue, low stock count, and total products

**Independent Test**: Log in as manager, navigate to `/dashboard`, verify KPI cards display correct metrics without any additional interaction

### Implementation for User Story 1

- [X] T011 [P] [US1] Create `src/features/dashboard/KpiCard.jsx` component that accepts `title`, `value`, `icon`, and `trend` props with responsive card styling
- [X] T012 [P] [US1] Create `src/features/dashboard/DashboardPage.jsx` as main container component with layout grid structure
- [X] T013 [US1] Import and render 4 KpiCard components in `DashboardPage.jsx` for: Today's Sales Count, Today's Revenue, Low Stock Count, Total Products
- [X] T014 [US1] Call `getDashboardKPIs()` in `DashboardPage.jsx` using `useEffect` and pass data to KpiCard components
- [X] T015 [US1] Add loading state in `DashboardPage.jsx` showing skeleton loaders while data fetches
- [X] T016 [US1] Add empty state handling in `DashboardPage.jsx` showing "No data available" when all KPIs are zero

**Checkpoint**: KPI cards display real-time data on dashboard ✅

---

## Phase 4: User Story 2 — Visualize Sales Trends Over Time (Priority: P2)

**Goal**: Display line chart showing daily revenue with time period selector (7, 30, 90 days)

**Independent Test**: View dashboard and verify sales trend chart displays correctly with interactive time period switching

### Implementation for User Story 2

- [ ] T017 [P] [US2] Create `src/features/dashboard/SalesTrendChart.jsx` component using Chart.js Line chart from react-chartjs-2
- [ ] T018 [P] [US2] Add time period selector dropdown in `DashboardPage.jsx` using PrimeReact Dropdown component with options: Today, 7 Days, 30 Days, 90 Days, This Month
- [ ] T019 [US2] Call `getSalesTrend(days)` in `DashboardPage.jsx` based on selected time period and pass data to `SalesTrendChart.jsx`
- [ ] T020 [US2] Configure Chart.js chart options in `SalesTrendChart.jsx` with:
  - Responsive sizing
  - Brand colors (#732635 for line, #f8f6f6 background)
  - Interactive tooltips showing exact revenue values
  - X-axis labels formatted as dates (e.g., "Mar 21")
- [ ] T021 [US2] Handle zero-data state in `SalesTrendChart.jsx` showing "No sales data for selected period" message

**Checkpoint**: Sales trend chart displays with time period switching ✅

---

## Phase 5: User Story 3 — Monitor Category Performance (Priority: P3)

**Goal**: Display doughnut chart showing sales distribution by category

**Independent Test**: View dashboard and verify category performance chart shows breakdown with hover tooltips

### Implementation for User Story 3

- [ ] T022 [P] [US3] Create `src/features/dashboard/CategoryChart.jsx` component using Chart.js Doughnut chart from react-chartjs-2
- [ ] T023 [US3] Call `getCategoryPerformance()` in `DashboardPage.jsx` and pass data to `CategoryChart.jsx`
- [ ] T024 [US3] Configure Chart.js chart options in `CategoryChart.jsx` with:
  - Brand color palette for category segments
  - Interactive tooltips showing revenue and percentage
  - Legend positioned at bottom
  - Cutout percentage for doughnut style
- [ ] T025 [US3] Handle categories with zero sales in `CategoryChart.jsx` by excluding them from chart or showing 0%

**Checkpoint**: Category performance chart displays sales breakdown ✅

---

## Phase 6: User Story 4 — Track Top Performing Products (Priority: P4)

**Goal**: Display ranked table of top 10 products by units sold

**Independent Test**: View dashboard and verify top products table shows ranked list with click-through to product detail

### Implementation for User Story 4

- [ ] T026 [P] [US4] Create `src/features/dashboard/TopProductsTable.jsx` component using PrimeReact Table component
- [ ] T027 [US4] Call `getTopProducts(limit = 10)` in `DashboardPage.jsx` and pass data to `TopProductsTable.jsx`
- [ ] T028 [US4] Configure table columns in `TopProductsTable.jsx` to display: Rank (#), Product Name, Units Sold, Revenue
- [ ] T029 [US4] Add click handler in `TopProductsTable.jsx` to navigate to `/products/:id` when product name is clicked using React Router `useNavigate`
- [ ] T030 [US4] Handle empty state in `TopProductsTable.jsx` showing "No products sold this month" message

**Checkpoint**: Top products table displays ranked best-sellers ✅

---

## Phase 7: User Story 5 — Identify Low Stock Alerts (Priority: P5)

**Goal**: Display list of products below reorder threshold with urgency sorting

**Independent Test**: View dashboard and verify low stock section shows products needing reorder with navigation to edit page

### Implementation for User Story 5

- [ ] T031 [P] [US5] Create `src/features/dashboard/LowStockAlerts.jsx` component using PrimeReact Table or Card list
- [ ] T032 [US5] Call `getLowStockProducts()` in `DashboardPage.jsx` and pass data to `LowStockAlerts.jsx`
- [ ] T033 [US5] Display product details in `LowStockAlerts.jsx`: Product Name, Current Stock, Threshold, Shortage amount
- [ ] T034 [US5] Add visual urgency indicators in `LowStockAlerts.jsx` using PrimeReact Tag component (red for critical shortage, orange for moderate)
- [ ] T035 [US5] Add click handler in `LowStockAlerts.jsx` to navigate to `/products/:id/edit` when product is clicked
- [ ] T036 [US5] Handle all-stocked state in `LowStockAlerts.jsx` showing "All products well-stocked" success message

**Checkpoint**: Low stock alerts display inventory needing reorder ✅

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Responsive layout, performance optimization, and validation

- [ ] T037 [P] Implement responsive grid layout in `DashboardPage.jsx`:
  - Desktop (≥1024px): 4-column KPI grid, 2-column chart layout
  - Tablet (768px–1023px): 2-column KPI grid, single-column charts
  - Mobile (<768px): Single-column stack for all sections
- [ ] T038 [P] Add error boundaries in `DashboardPage.jsx` to gracefully handle API failures
- [ ] T039 [P] Verify dashboard route `/dashboard` is guarded for manager-only access in React Router configuration
- [ ] T040 [P] Add "Last updated" timestamp in `DashboardPage.jsx` showing when data was fetched
- [ ] T041 [P] Test all chart tooltips and interactions on touch devices (mobile/tablet)
- [ ] T042 [P] Verify long product names truncate gracefully with ellipsis in `TopProductsTable.jsx` and `LowStockAlerts.jsx`
- [ ] T043 [P] Run quickstart.md validation scenarios 1–15 and verify all pass
- [ ] T044 [P] Run `npm run build` — verify zero errors and bundle size is acceptable

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — starts immediately
- **Phase 2 (Service Layer)**: Depends on Phase 1 — MUST complete before UI work
- **Phase 3 (US1)**: Depends on Phase 2 — can display KPIs
- **Phase 4 (US2)**: Depends on Phase 2 — can display sales trends
- **Phase 5 (US3)**: Depends on Phase 2 — can display category data
- **Phase 6 (US4)**: Depends on Phase 2 — can display product data
- **Phase 7 (US5)**: Depends on Phase 2 — can display inventory data
- **Phase 8 (Polish)**: Depends on Phases 3–7 completion

### User Story Dependencies

- **US1 (P1)**: Depends on Phase 2 (service layer) — independently testable
- **US2 (P2)**: Depends on Phase 2 (service layer) — independently testable
- **US3 (P3)**: Depends on Phase 2 (service layer) — independently testable
- **US4 (P4)**: Depends on Phase 2 (service layer) — independently testable
- **US5 (P5)**: Depends on Phase 2 (service layer) — independently testable

### Within Each User Story

- Service functions before UI components
- Core implementation before edge cases
- Story complete before moving to next priority

### Parallel Opportunities

**Phase 1 (Setup)**: Sequential only (T001 → T002 → T003 → T004)

**Phase 2 (Service Layer)**:
```bash
# T006, T007, T008, T009, T010 can all run in parallel (different functions):
Task: "Add getDashboardKPIs() function"
Task: "Add getSalesTrend(days) function"
Task: "Add getCategoryPerformance() function"
Task: "Add getTopProducts(limit) function"
Task: "Add getLowStockProducts() function"
```

**Phase 3 (US1)**:
```bash
# T011, T012 can run in parallel (different components):
Task: "Create KpiCard component"
Task: "Create DashboardPage container"
```

**Phase 4–7 (US2–US5)**:
```bash
# All user story phases can run in parallel after Phase 2:
Task: "US2 — Create SalesTrendChart component"
Task: "US3 — Create CategoryChart component"
Task: "US4 — Create TopProductsTable component"
Task: "US5 — Create LowStockAlerts component"
```

**Phase 8 (Polish)**:
```bash
# T037, T038, T039, T040, T041, T042 can all run in parallel (independent concerns):
Task: "Implement responsive grid layout"
Task: "Add error boundaries"
Task: "Verify route guards"
Task: "Add last updated timestamp"
```

---

## Parallel Example: Service Layer (Phase 2)

```bash
# Launch T006, T007, T008, T009, T010 together (different functions, no dependencies):
Task A: T006 — getDashboardKPIs() for KPI cards
Task B: T007 — getSalesTrend(days) for trend chart
Task C: T008 — getCategoryPerformance() for category chart
Task D: T009 — getTopProducts(limit) for top products table
Task E: T010 — getLowStockProducts() for inventory alerts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (dependencies)
2. Complete Phase 2: Service Layer (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: KPI cards display correct metrics ✅
5. Ship if MVP is sufficient

### Incremental Delivery

1. Phases 1–2 → Foundation ready (libraries + service layer)
2. Phase 3 (US1) → KPI cards → MVP!
3. Phase 4 (US2) → Sales trend chart → Better insights
4. Phase 5 (US3) → Category breakdown → Category-level insights
5. Phase 6 (US4) → Top products → Product-level insights
6. Phase 7 (US5) → Low stock alerts → Inventory management
7. Phase 8 → Polish → Production ready

### Single Developer Flow

1. T001–T004: Install dependencies (15 min)
2. T005–T010: Service layer (1–2 hours)
3. T011–T016: US1 — KPI cards (1 hour)
4. **Checkpoint**: Test KPI display
5. T017–T021: US2 — Sales trend chart (2 hours)
6. **Checkpoint**: Test chart interactions
7. T022–T025: US3 — Category chart (1.5 hours)
8. T026–T030: US4 — Top products (1.5 hours)
9. T031–T036: US5 — Low stock alerts (1.5 hours)
10. T037–T044: Polish (1–2 hours)

---

## Notes

- [P] tasks = different files/functions, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Phase 2 (Service Layer) is the critical path — blocks all UI work
- Commit after each task or logical group
- Stop at checkpoints to validate independently
- Chart.js colors MUST use brand palette (#732635 primary) per Principle IV
- Dashboard route MUST be guarded for managers only per Principle II (RBAC)
