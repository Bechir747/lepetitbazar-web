# Research: Dashboard Analytics for Store Manager

**Feature**: 004-dashboard-analytics
**Date**: 2026-03-28
**Status**: Complete — All technical decisions resolved

## Summary

All technical decisions for the dashboard analytics feature are resolved. PrimeReact and Chart.js integrate well with the existing React 18 + Supabase stack. No schema changes required — all data exists in current `orders`, `order_items`, `products`, and `categories` tables.

---

## Decision 1: UI Component Library — PrimeReact

**Decision**: Use PrimeReact for dashboard UI components (Card, Table, Panel, Dropdown).

**Rationale**: PrimeReact provides polished, accessible, and responsive components that reduce custom CSS development time. The library integrates seamlessly with React 18 and offers theming support to match the existing color palette.

**Installation**:
```bash
npm install primereact primeicons
```

**Components to use**:
- `Card` — KPI display containers
- `Table` — Top products list
- `Panel` — Section containers with collapsible headers
- `Dropdown` — Time period selector
- `Tag` — Status badges (low stock alerts)

**Alternatives considered**:
- **Continue with Tailwind-only**: More control but slower development. Rejected — violates Principle V (ship faster with existing libraries).
- **Material-UI (MUI)**: Heavier bundle size, different design language. Rejected — PrimeReact is lighter and easier to theme.
- **Ant Design**: Similar to PrimeReact but less flexible theming. Rejected — PrimeReact has better CSS customization.

---

## Decision 2: Chart Library — Chart.js with react-chartjs-2

**Decision**: Use Chart.js via the `react-chartjs-2` React wrapper for all dashboard charts.

**Rationale**: Chart.js is industry-standard for React dashboards with excellent documentation, active maintenance, and extensive chart type support. The `react-chartjs-2` wrapper provides clean React integration without manual canvas manipulation.

**Installation**:
```bash
npm install chart.js react-chartjs-2
```

**Chart types**:
- **Line chart** — Sales trends over time (default 7 days)
- **Bar chart** — Alternative for sales trends (user preference)
- **Doughnut/Pie chart** — Category performance breakdown
- **Horizontal bar chart** — Top products ranking

**Alternatives considered**:
- **Recharts**: Simpler declarative API. Rejected — Chart.js has better performance for larger datasets and better PrimeReact ecosystem integration.
- **Victory**: Good animations. Rejected — smaller community, less documentation.
- **Custom SVG charts**: Maximum control. Rejected — violates Principle V (over-engineering).

---

## Decision 3: Dashboard Service Layer

**Decision**: Create `src/services/dashboard.js` with Supabase queries for all dashboard metrics. All aggregation performed in PostgreSQL via Supabase.

**Rationale**: Database-level aggregation is exponentially more efficient than fetching raw data and computing in JavaScript. Supabase supports complex queries with grouping, date functions, and filtering.

**Functions to implement**:

```javascript
// src/services/dashboard.js
export async function getDashboardKPIs()
export async function getSalesTrend(days = 7)
export async function getCategoryPerformance(month = currentMonth)
export async function getTopProducts(limit = 10)
export async function getLowStockProducts()
```

**Query patterns**:

**Today's KPIs**:
```javascript
const { data } = await supabase
  .from('orders')
  .select('total_amount, status')
  .gte('created_at', startOfDay)
  .lt('created_at', endOfDay)
```

**Sales Trend (7 days)**:
```javascript
// Use date_trunc for daily grouping
const { data } = await supabase
  .rpc('get_sales_trend', { days: 7 })
// Or client-side aggregation if RPC not available
```

**Category Performance**:
```javascript
const { data } = await supabase
  .from('order_items')
  .select(`
    line_total,
    product:products (
      category:categories (id, name)
    )
  `)
  .gte('created_at', startOfMonth)
```

**Alternatives considered**:
- **Supabase RPC functions**: Create PostgreSQL stored procedures for complex aggregations. Rejected — adds migration complexity; queries are simple enough for client-side Supabase.
- **Edge functions**: Server-side aggregation via Supabase Edge Functions. Rejected — over-engineering; violates Principle I (Supabase-first is sufficient).
- **Client-side aggregation**: Fetch all orders and compute in JavaScript. Rejected — inefficient for stores with 10,000+ orders.

---

## Decision 4: Chart Color Palette Mapping

**Decision**: Map existing lepetitbazar color palette to Chart.js datasets for design system compliance (Principle IV).

**Color mapping**:

```javascript
const chartColors = {
  primary: '#732635',      // Main data series (bars, lines)
  primaryLight: '#9a3b4a', // Hover states
  secondary: '#1e1416',    // Text, labels
  light: '#f8f6f6',        // Chart background
  gray: '#6b7280',         // Grid lines
  success: '#10b981',      // Positive indicators
  warning: '#f59e0b',      // Low stock alerts
}
```

**Chart.js defaults**:
```javascript
Chart.defaults.color = '#6b7280'
Chart.defaults.borderColor = '#e5e7eb'
Chart.defaults.font.family = 'system-ui, -apple-system, sans-serif'
```

**Alternatives considered**:
- **Default Chart.js colors**: Blue, red, green, etc. Rejected — violates Principle IV (design system compliance).
- **Random colors per dataset**: Dynamic but inconsistent. Rejected — professional dashboards need consistent color semantics.

---

## Decision 5: Time Period Handling

**Decision**: Use predefined time periods (Today, 7 Days, 30 Days, 90 Days, This Month, Last Month) with JavaScript `date-fns` or native `Date` for calculations.

**Rationale**: Predefined periods cover 95% of manager use cases. Custom date range picker adds complexity with marginal value.

**Period calculations**:
```javascript
const periods = {
  today: { start: startOfDay(), end: endOfDay() },
  last7Days: { start: subDays(new Date(), 7), end: new Date() },
  last30Days: { start: subDays(new Date(), 30), end: new Date() },
  last90Days: { start: subDays(new Date(), 90), end: new Date() },
  thisMonth: { start: startOfMonth(new Date()), end: endOfMonth(new Date()) },
  lastMonth: { start: startOfMonth(subMonths(new Date(), 1)), end: endOfMonth(subMonths(new Date(), 1)) },
}
```

**Alternatives considered**:
- **Custom date range picker**: `react-datepicker` or similar. Rejected — adds dependency and complexity; predefined periods sufficient for v1.
- **Relative periods only**: "Last 7 days" without fixed months. Rejected — business users expect calendar month views (This Month, Last Month).

---

## Decision 6: Cancelled Orders Handling

**Decision**: Exclude cancelled orders from ALL sales metrics and charts. Show separate "Cancelled Orders" count only if requested (out of scope for v1).

**Rationale**: Cancelled orders do not represent actual business performance. Including them would distort sales trends and KPIs.

**Implementation**:
```javascript
// All queries filter by status
.where('status', 'neq', 'cancelled')
```

**Alternatives considered**:
- **Include cancelled orders with strikethrough**: Show gross vs net sales. Rejected — adds complexity; net sales (excluding cancelled) is the standard metric.
- **Separate cancelled section**: Show cancelled count and value. Rejected — out of scope for v1; can be added later if managers request it.

---

## Decision 7: Responsive Layout Strategy

**Decision**: Dashboard uses responsive grid layout:
- **Desktop (≥1024px)**: 3-column grid for KPIs, 2-column for charts
- **Tablet (768px–1023px)**: 2-column grid for KPIs, single column for charts
- **Mobile (<768px)**: Single column stack for all sections

**Rationale**: Managers primarily view dashboards on desktop, but mobile access is valuable for quick checks. Responsive design ensures usability across devices without separate mobile app.

**Layout approach**:
```jsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <KpiCard />
  <KpiCard />
  <KpiCard />
  <KpiCard />
</div>
```

**Alternatives considered**:
- **Desktop-only dashboard**: Simpler but excludes mobile managers. Rejected — mobile responsiveness is standard expectation.
- **Separate mobile dashboard**: Different component for mobile. Rejected — doubles maintenance; responsive design is sufficient.

---

## Decision 8: Data Freshness Strategy

**Decision**: Dashboard refreshes on page load only (no real-time updates, no auto-refresh). Manual refresh via browser reload or future "Refresh" button (out of scope for v1).

**Rationale**: Real-time updates add significant complexity (WebSockets, polling, state management) with marginal value for small-to-medium stores where sales frequency is low.

**Implementation**:
```javascript
useEffect(() => {
  loadDashboardData()
}, []) // Load once on mount
```

**Alternatives considered**:
- **Auto-refresh every 30 seconds**: `setInterval` polling. Rejected — unnecessary network traffic; sales data doesn't change that frequently.
- **WebSocket live updates**: Supabase Realtime subscription. Rejected — over-engineering; violates Principle V (simplicity).
- **Pull-to-refresh**: Mobile gesture. Rejected — non-standard for web dashboards.

---

## Best Practices Summary

### Performance
- Aggregate data in PostgreSQL, not JavaScript
- Limit result sets (top 10 products, last 90 days max)
- Use Supabase `.select()` with specific columns (no `*`)
- Index `orders.created_at` and `orders.status` for fast filtering

### UX
- Show loading skeletons during data fetch
- Handle empty states gracefully ("No sales data available")
- Use consistent color semantics (red = alerts, green = positive)
- Provide tooltips on chart hover for exact values

### Accessibility
- PrimeReact components include ARIA attributes
- Chart.js supports text alternatives via plugins
- Keyboard navigation for time period selector
- Color contrast meets WCAG AA standards

### Code Organization
- Service layer: `src/services/dashboard.js`
- Components: `src/features/dashboard/`
- No Supabase calls in components — all via service
- Reusable `KpiCard` component for consistency

---

## Migration/Setup Checklist

1. Install PrimeReact: `npm install primereact primeicons`
2. Install Chart.js: `npm install chart.js react-chartjs-2`
3. Import PrimeReact CSS in `main.jsx` or `App.jsx`
4. Configure Chart.js defaults with brand colors
5. Create `src/services/dashboard.js` with all query functions
6. Create dashboard components in `src/features/dashboard/`
7. Update `/dashboard` route to use new `DashboardPage`
8. Verify manager-only access via route guard
