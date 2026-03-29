# Feature Specification: Dashboard Analytics for Store Manager

**Feature Branch**: `004-dashboard-analytics`
**Created**: 2026-03-28
**Status**: Draft
**Input**: User description: "improve dashboard - use primeReact + chart.js to show all detals that store manager (owner) need to know"

## User Scenarios & Testing

### User Story 1 — View Key Performance Metrics at a Glance (Priority: P1) 🎯 MVP

As a store manager, I want to see the most important business metrics on the dashboard so that I can quickly understand how the store is performing today, this week, and this month.

**Why this priority**: This is the core value of a manager dashboard. Without immediate visibility into sales, revenue, and inventory status, the manager cannot make informed decisions. This is the minimum viable dashboard that delivers immediate business value.

**Independent Test**: Log in as manager, navigate to `/dashboard`, verify KPI cards show today's sales count, today's revenue, low stock products count, and total products — all without any additional navigation or interaction.

**Acceptance Scenarios**:

1. **Given** I am logged in as a manager, **When** I navigate to the dashboard, **Then** I see KPI cards displaying today's sales count, today's revenue, low stock alert count, and total product count
2. **Given** sales have occurred today, **When** I view the dashboard, **Then** the revenue and sales count reflect actual transactions from today only
3. **Given** products have stock below threshold, **When** I view the dashboard, **Then** the low stock count accurately reflects items needing reorder

---

### User Story 2 — Visualize Sales Trends Over Time (Priority: P2)

As a store manager, I want to see sales trends displayed in charts so that I can identify patterns, peak periods, and slow periods to make better staffing and inventory decisions.

**Why this priority**: Raw numbers tell only part of the story. Visual trends help managers spot issues (declining sales) and opportunities (seasonal peaks) that aren't obvious from individual transactions. This transforms the dashboard from a status display into a decision-support tool.

**Independent Test**: View the dashboard and verify there is a line or bar chart showing daily sales revenue for the past 7 days and past 30 days, with the ability to switch between time periods.

**Acceptance Scenarios**:

1. **Given** I am on the dashboard, **When** I view the sales trend chart, **Then** I see daily revenue for the past 7 days by default
2. **Given** I want to see a longer trend, **When** I select "Last 30 Days", **Then** the chart updates to show daily revenue for the past month
3. **Given** there were days with zero sales, **When** I view the chart, **Then** those days show zero (not missing data points)

---

### User Story 3 — Monitor Category Performance (Priority: P3)

As a store manager, I want to see which product categories are selling best so that I can optimize inventory, promotions, and shelf space allocation.

**Why this priority**: Category insights drive inventory and merchandising decisions. Knowing which categories drive revenue helps managers focus their attention and resources on high-performers and address under-performers.

**Independent Test**: View the dashboard and verify there is a pie or bar chart showing sales distribution by product category for the current month.

**Acceptance Scenarios**:

1. **Given** I am on the dashboard, **When** I view the category performance chart, **Then** I see a breakdown of sales by category for the current month
2. **Given** some categories have no sales this month, **When** I view the chart, **Then** categories with zero sales are either not shown or shown with 0%
3. **Given** I want to understand the data better, **When** I hover over a category segment, **Then** I see the exact revenue and percentage for that category

---

### User Story 4 — Track Top Performing Products (Priority: P4)

As a store manager, I want to see which products are selling the most so that I can ensure they stay in stock and consider similar products for expansion.

**Why this priority**: Product-level insights enable tactical decisions about reordering, promotions, and discontinuation. Top sellers represent the backbone of the business and must never go out of stock.

**Independent Test**: View the dashboard and verify there is a table or horizontal bar chart showing the top 5-10 products by units sold or revenue for the current month.

**Acceptance Scenarios**:

1. **Given** I am on the dashboard, **When** I view the top products section, **Then** I see a ranked list of top-selling products by units or revenue
2. **Given** I want to take action on a top product, **When** I click on a product name, **Then** I am navigated to the product detail page for that item
3. **Given** there are fewer than 10 products total, **When** I view the list, **Then** all products are shown (no empty slots)

---

### User Story 5 — Identify Low Stock Alerts (Priority: P5)

As a store manager, I want to see which products are running low on stock so that I can reorder before running out and losing sales.

**Why this priority**: Stockouts directly result in lost revenue and customer dissatisfaction. Proactive low stock alerts enable timely reordering and prevent missed sales opportunities.

**Independent Test**: View the dashboard and verify there is a section showing products with stock quantity below their low stock threshold, sorted by urgency.

**Acceptance Scenarios**:

1. **Given** products have stock below their threshold, **When** I view the dashboard, **Then** I see a list of low stock products with current quantity and threshold values
2. **Given** all products are adequately stocked, **When** I view the dashboard, **Then** the low stock section shows a "All products well-stocked" message or is hidden
3. **Given** I want to reorder a low stock product, **When** I click on a product in the low stock list, **Then** I am navigated to the product edit page or supplier page

---

### Edge Cases

- What happens when there are zero sales in the selected time period? (Charts should show zero, not break or show empty)
- How does the system handle a newly created store with no historical data? (Show "No data available" or start from creation date)
- What happens when a product has no category assigned? (Group as "Uncategorized" or exclude from category chart)
- How are cancelled orders handled in sales metrics? (Exclude cancelled orders from revenue and unit counts)
- What if two products have identical sales (tie for top position)? (Show both with same rank or use revenue as tiebreaker)

## Requirements

### Functional Requirements

- **FR-001**: System MUST display KPI cards showing today's sales count, today's revenue, low stock product count, and total product count
- **FR-002**: System MUST display a sales trend chart showing daily revenue for configurable time periods (7 days, 30 days, 90 days)
- **FR-003**: System MUST display a category performance chart showing sales distribution by product category
- **FR-004**: System MUST display a ranked list of top-selling products (top 5-10) by units sold or revenue
- **FR-005**: System MUST display a low stock alert section listing products below their reorder threshold
- **FR-006**: System MUST allow users to switch between time period views (Today, 7 Days, 30 Days, 90 Days, This Month, Last Month)
- **FR-007**: System MUST exclude cancelled orders from all sales metrics and charts
- **FR-008**: System MUST show interactive tooltips on charts displaying exact values on hover
- **FR-009**: System MUST provide click-through navigation from dashboard elements to detailed product/category pages
- **FR-010**: System MUST handle stores with no historical data gracefully (show "No data available" message)

### Key Entities

- **Sales Metric**: Aggregated sales data including count, revenue, and time period. Calculated from orders table.
- **KPI Card**: Summary display component showing a single metric (count or value) with optional comparison indicator.
- **Trend Chart**: Time-series visualization showing metric progression over days/weeks/months.
- **Category Performance**: Aggregated sales grouped by product category, shown as percentage of total.
- **Low Stock Alert**: Product listing where current stock falls below the defined reorder threshold.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Manager can view all key dashboard metrics within 3 seconds of page load
- **SC-002**: Dashboard accurately reflects sales data updated within the last 5 minutes
- **SC-003**: All charts render correctly on viewports from 375px (mobile) to 1920px (desktop)
- **SC-004**: Manager can identify top 3 business insights (e.g., best day, top category, low stock items) within 30 seconds of viewing dashboard
- **SC-005**: 100% of dashboard elements are clickable and navigate to relevant detail pages where applicable

## Assumptions

- The store manager role already exists and has appropriate permissions to view all sales data
- Historical order data exists in the system from previous transactions
- The existing dashboard page (`/dashboard`) is accessible only to managers (RBAC enforced)
- Chart.js and PrimeReact libraries can be added as npm dependencies
- Mobile-responsive design is required but advanced mobile-specific features are out of scope for v1
- Real-time updates (live sales feed) are out of scope — dashboard refreshes on page load only
- Export functionality (PDF, Excel) is out of scope for v1 but may be added later
- Custom date range picker is out of scope for v1 — predefined periods only
