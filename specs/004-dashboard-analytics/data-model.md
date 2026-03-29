# Data Model: Dashboard Analytics for Store Manager

**Feature**: 004-dashboard-analytics
**Date**: 2026-03-28

## Summary

No new database tables required. Dashboard aggregates data from existing `orders`, `order_items`, `products`, and `categories` tables. All metrics are derived from existing schema.

---

## Existing Tables Queried

### orders

**Purpose**: Sales transaction data for KPIs and trends

**Columns used**:
- `id` — Count for sales volume
- `total_amount` — Sum for revenue
- `status` — Filter out cancelled orders
- `created_at` — Time-based grouping (daily, monthly)
- `seller_id` — Optional: filter by seller (future enhancement)

**Filters applied**:
- `status != 'cancelled'` — Exclude cancelled orders from all metrics
- `created_at >= [period_start]` — Time period filtering
- `created_at < [period_end]` — Time period filtering

### order_items

**Purpose**: Product-level analytics (top products, category performance)

**Columns used**:
- `product_id` — Join to products table
- `quantity` — Sum for units sold
- `unit_price` — Verify pricing
- `line_total` — Sum for revenue by product/category

### products

**Purpose**: Product information and inventory alerts

**Columns used**:
- `id` — Join key
- `name` — Display in top products, low stock alerts
- `category_id` — Join to categories for category breakdown
- `stock_quantity` — Compare against threshold for low stock alerts
- `low_stock_threshold` — Reorder point for alerts

### categories

**Purpose**: Category names for performance breakdown

**Columns used**:
- `id` — Join key
- `name` — Display in category chart

---

## Derived Metrics

### KPIs (Key Performance Indicators)

**Today's Sales Count**:
```sql
SELECT COUNT(*) 
FROM orders 
WHERE DATE(created_at) = CURRENT_DATE 
  AND status != 'cancelled'
```

**Today's Revenue**:
```sql
SELECT SUM(total_amount) 
FROM orders 
WHERE DATE(created_at) = CURRENT_DATE 
  AND status != 'cancelled'
```

**Low Stock Count**:
```sql
SELECT COUNT(*) 
FROM products 
WHERE stock_quantity < low_stock_threshold
```

**Total Products**:
```sql
SELECT COUNT(*) FROM products
```

### Sales Trend

**Daily Revenue (Last N Days)**:
```sql
SELECT 
  DATE(created_at) as date,
  SUM(total_amount) as revenue,
  COUNT(*) as order_count
FROM orders
WHERE created_at >= CURRENT_DATE - INTERVAL 'N days'
  AND status != 'cancelled'
GROUP BY DATE(created_at)
ORDER BY date ASC
```

### Category Performance

**Revenue by Category (Current Month)**:
```sql
SELECT 
  c.id,
  c.name,
  SUM(oi.line_total) as revenue,
  COUNT(DISTINCT o.id) as order_count
FROM order_items oi
JOIN products p ON oi.product_id = p.id
JOIN categories c ON p.category_id = c.id
JOIN orders o ON oi.order_id = o.id
WHERE o.created_at >= DATE_TRUNC('month', CURRENT_DATE)
  AND o.status != 'cancelled'
GROUP BY c.id, c.name
ORDER BY revenue DESC
```

### Top Products

**Top 10 Products by Units Sold (Current Month)**:
```sql
SELECT 
  p.id,
  p.name,
  SUM(oi.quantity) as units_sold,
  SUM(oi.line_total) as revenue
FROM order_items oi
JOIN products p ON oi.product_id = p.id
JOIN orders o ON oi.order_id = o.id
WHERE o.created_at >= DATE_TRUNC('month', CURRENT_DATE)
  AND o.status != 'cancelled'
GROUP BY p.id, p.name
ORDER BY units_sold DESC
LIMIT 10
```

### Low Stock Alerts

**Products Below Threshold**:
```sql
SELECT 
  id,
  name,
  stock_quantity,
  low_stock_threshold,
  (low_stock_threshold - stock_quantity) as shortage
FROM products
WHERE stock_quantity < low_stock_threshold
ORDER BY shortage DESC
```

---

## Data Freshness

**Update Frequency**: Dashboard refreshes on page load only (no real-time updates).

**Data Latency**: Metrics reflect data as of last page load. Typical latency: <1 minute from transaction to dashboard display.

**Stale Data Handling**: No explicit handling — user refreshes browser to see updated data.

---

## Edge Cases

### No Historical Data

**Scenario**: New store with zero orders.

**Handling**: 
- KPIs show 0 or "—"
- Charts show "No data available" message
- Top products list is empty
- Low stock shows products if any exist

### Cancelled Orders

**Scenario**: Order was created then cancelled.

**Handling**: Excluded from ALL metrics via `status != 'cancelled'` filter.

### Products Without Category

**Scenario**: Product has `category_id = NULL`.

**Handling**: Excluded from category performance chart (INNER JOIN). Optionally shown as "Uncategorized" (future enhancement).

### Tie in Top Products

**Scenario**: Two products have identical units sold.

**Handling**: Both shown with same rank, or revenue used as tiebreaker.

### Timezone Handling

**Scenario**: Store operates in different timezone than server.

**Handling**: Use Supabase timezone settings or convert in JavaScript. For v1, use server timezone (UTC or Supabase default).

---

## RLS (Row-Level Security) Considerations

**Current RLS on `orders` table**:
- Managers can view all orders
- Sellers can view only their own orders

**Dashboard Impact**:
- Manager dashboard shows store-wide metrics (all orders)
- RLS automatically enforces data access at database level
- No additional RLS policies needed for dashboard

**Verification**:
```sql
-- Verify manager can see all orders
SELECT COUNT(*) FROM orders; -- Should return all store orders

-- Verify seller sees only their orders
-- (Seller should not access dashboard at all - route guarded)
```

---

## Performance Optimization

### Indexes

**Recommended indexes** (verify existence):
```sql
-- For time-based filtering
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- For status filtering
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- For category joins
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
```

### Query Optimization

- Use `.select()` with specific columns (no `SELECT *`)
- Limit result sets (top 10 products, last 90 days max)
- Use date range filters (not function-based filters on indexed columns)
- Consider Supabase RPC for complex aggregations if client-side queries are slow

---

## Entity Relationships

```
orders (1) ──→ (N) order_items (N) ──→ (1) products (N) ──→ (1) categories
   │                                              │
   │                                              │
   └────────────── Dashboard Metrics ─────────────┘
```

**Aggregation Flow**:
1. `orders` → KPIs (count, sum)
2. `orders` + `order_items` → Sales trend (daily grouping)
3. `order_items` + `products` + `categories` → Category performance
4. `order_items` + `products` → Top products
5. `products` → Low stock alerts

---

## Notes

- No schema changes required for this feature
- All queries compatible with existing Supabase setup
- RLS policies already enforce manager-only access
- Dashboard is read-only — no mutations or data modifications
