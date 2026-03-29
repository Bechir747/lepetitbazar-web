# Quickstart: Dashboard Analytics — End-to-End Validation

**Feature**: 004-dashboard-analytics
**Date**: 2026-03-28

## Prerequisites

- Supabase project with existing `orders`, `order_items`, `products`, `categories` tables
- At least one manager account for testing
- Sample order data (at least 10-20 orders across multiple days for trend visualization)
- `.env` file with valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- `npm run dev` started (http://localhost:5173)
- PrimeReact and Chart.js installed: `npm install primereact primeicons chart.js react-chartjs-2`

---

## Scenario 1: Manager Accesses Dashboard

1. Log in as **manager**
2. Navigate to `/dashboard` via sidebar
3. **Expected**: Dashboard page loads with 5 sections visible:
   - KPI Cards (4 cards: Today's Sales, Today's Revenue, Low Stock, Total Products)
   - Sales Trend Chart (line or bar chart)
   - Category Performance Chart (pie or doughnut chart)
   - Top Products Table (ranked list)
   - Low Stock Alerts (if any products below threshold)
4. **Pass criteria**: All sections render without errors within 3 seconds

---

## Scenario 2: KPI Cards Display Correct Metrics

1. Log in as manager, go to `/dashboard`
2. **Expected**: KPI cards show:
   - **Today's Sales Count**: Number of orders placed today (excluding cancelled)
   - **Today's Revenue**: Sum of order totals for today
   - **Low Stock Count**: Number of products with `stock_quantity < low_stock_threshold`
   - **Total Products**: Total count of all products
3. Manually verify counts match database:
   ```sql
   SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURRENT_DATE AND status != 'cancelled';
   SELECT SUM(total_amount) FROM orders WHERE DATE(created_at) = CURRENT_DATE AND status != 'cancelled';
   SELECT COUNT(*) FROM products WHERE stock_quantity < low_stock_threshold;
   SELECT COUNT(*) FROM products;
   ```
4. **Pass criteria**: KPI values match manual SQL queries

---

## Scenario 3: Sales Trend Chart Shows 7-Day Default

1. View dashboard
2. **Expected**: Sales trend chart displays daily revenue for past 7 days
3. **Expected**: X-axis shows dates (e.g., "Mar 21", "Mar 22", …)
4. **Expected**: Y-axis shows revenue values
5. **Expected**: Days with zero sales show 0 (not missing)
6. **Expected**: Hovering over data point shows exact revenue value in tooltip
7. **Pass criteria**: Chart accurately reflects order data from past 7 days

---

## Scenario 4: Time Period Switcher Works

1. View dashboard
2. Locate time period selector (dropdown or buttons)
3. Select "Last 30 Days"
4. **Expected**: Sales trend chart updates to show 30 days of data
5. Select "Last 90 Days"
6. **Expected**: Chart updates to show 90 days
7. Select "This Month"
8. **Expected**: Chart shows current month-to-date
9. **Pass criteria**: Chart updates correctly for each time period selection

---

## Scenario 5: Category Performance Chart Displays

1. View dashboard
2. **Expected**: Category chart shows sales distribution by category for current month
3. **Expected**: Each category segment shows percentage (e.g., "Electronics 45%")
4. **Expected**: Hovering over segment shows exact revenue and percentage
5. **Expected**: Categories with zero sales are not shown or shown as 0%
6. **Pass criteria**: Chart accurately reflects category-level sales data

---

## Scenario 6: Top Products Table Shows Rankings

1. View dashboard
2. **Expected**: Top products section shows ranked list (top 5-10)
3. **Expected**: Each row shows product name, units sold, and revenue
4. **Expected**: Products sorted by units sold (descending)
5. **Expected**: Clicking product name navigates to product detail page
6. **Pass criteria**: Top products accurately reflect best-selling items

---

## Scenario 7: Low Stock Alerts Display

1. Ensure some products have `stock_quantity < low_stock_threshold`
2. View dashboard
3. **Expected**: Low stock section lists products below threshold
4. **Expected**: Each alert shows product name, current stock, and threshold
5. **Expected**: Sorted by urgency (largest shortage first)
6. **Expected**: Clicking product navigates to product edit page
7. If no products are low stock:
   - **Expected**: Section shows "All products well-stocked" message or is hidden
8. **Pass criteria**: Low stock alerts accurately reflect inventory status

---

## Scenario 8: Cancelled Orders Excluded

1. Create a test order, then cancel it (set `status = 'cancelled'`)
2. Refresh dashboard
3. **Expected**: Cancelled order is NOT counted in Today's Sales or Revenue
4. **Expected**: Cancelled order does NOT appear in sales trend chart
5. **Expected**: Cancelled order does NOT contribute to product sales counts
6. **Pass criteria**: Cancelled orders excluded from all metrics

---

## Scenario 9: Empty State Handling (New Store)

1. Use a test Supabase instance with zero orders
2. Log in as manager, view dashboard
3. **Expected**: KPIs show 0 or "—"
4. **Expected**: Sales trend chart shows "No data available" message
5. **Expected**: Category chart shows "No data available" or is hidden
6. **Expected**: Top products table is empty or shows placeholder
7. **Expected**: No errors in browser console
8. **Pass criteria**: Dashboard handles zero-data state gracefully

---

## Scenario 10: Responsive Layout (Mobile)

1. Resize browser to 375px width (mobile)
2. View dashboard
3. **Expected**: All sections stack vertically in single column
4. **Expected**: KPI cards are readable (text not truncated)
5. **Expected**: Charts are legible (not overly compressed)
6. **Expected**: Time period selector is usable
7. Resize to 768px (tablet)
8. **Expected**: KPIs show 2-column grid
9. Resize to 1920px (desktop)
10. **Expected**: KPIs show 3-4 column grid, charts show side-by-side
11. **Pass criteria**: Dashboard is usable at all viewport sizes

---

## Scenario 11: Seller Cannot Access Dashboard

1. Log in as **seller** (without manager role)
2. Attempt to navigate to `/dashboard`
3. **Expected**: Redirected to unauthorized page or home page
4. **Expected**: Sidebar does not show "Dashboard" link (or shows disabled)
5. **Pass criteria**: Dashboard access restricted to managers only (RBAC)

---

## Scenario 12: Chart Color Palette Compliance

1. View dashboard
2. **Expected**: Chart colors use brand palette (#732635 primary)
3. **Expected**: Grid lines are subtle gray (not harsh black)
4. **Expected**: Text labels are readable (sufficient contrast)
5. **Expected**: No jarring or clashing colors
6. **Pass criteria**: Charts match lepetitbazar design system

---

## Scenario 13: Long Product Names Truncate Gracefully

1. Create product with very long name (50+ characters)
2. Ensure it appears in top products or low stock list
3. View dashboard
4. **Expected**: Long names truncate with ellipsis (…)
5. **Expected**: No layout overflow or horizontal scroll
6. **Expected**: Hovering shows full name in tooltip
7. **Pass criteria**: Long names handled gracefully

---

## Scenario 14: Data Freshness Validation

1. Note current KPI values
2. Create a new test order (as seller via `/cart`)
3. Refresh dashboard (as manager)
4. **Expected**: Today's Sales count increased by 1
5. **Expected**: Today's Revenue increased by order total
6. **Expected**: Top products updated if relevant
7. **Pass criteria**: Dashboard reflects new orders after refresh

---

## Scenario 15: Performance Benchmark

1. Open browser DevTools → Network tab
2. Navigate to `/dashboard`
3. **Expected**: All API calls complete in <500ms
4. **Expected**: Page fully renders in <3 seconds
5. **Expected**: No N+1 query patterns (check Supabase logs)
6. **Pass criteria**: Dashboard meets SC-001 performance requirement

---

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| SC-001: Load time | <3 seconds | DevTools Network tab |
| SC-002: Data freshness | <5 minutes | Compare order time vs dashboard display |
| SC-003: Responsive | 375px–1920px | Resize browser, verify layout |
| SC-004: Insight speed | <30 seconds | Time user to identify top 3 insights |
| SC-005: Click accuracy | 100% | Click all interactive elements, verify navigation |

---

## Troubleshooting

**Issue**: Dashboard shows 0 for all KPIs despite existing orders

- **Check**: Orders have `status != 'cancelled'`
- **Check**: Orders have `created_at` within expected date range
- **Check**: Supabase RLS policies allow manager to read orders

**Issue**: Sales trend chart is empty

- **Check**: Orders exist in past 7/30/90 days
- **Check**: Chart.js is properly imported and initialized
- **Check**: Data format matches Chart.js expectations (labels, datasets)

**Issue**: Category chart shows "Uncategorized"

- **Check**: All products have `category_id` assigned
- **Check**: Categories exist in `categories` table

**Issue**: Low stock section shows products that are in stock

- **Check**: `stock_quantity < low_stock_threshold` comparison
- **Check**: Threshold values are set correctly in product data

**Issue**: Dashboard is slow (>3 seconds)

- **Check**: Supabase query performance (check logs for slow queries)
- **Check**: Indexes exist on `orders.created_at` and `orders.status`
- **Check**: Not fetching unnecessary columns (no `SELECT *`)
