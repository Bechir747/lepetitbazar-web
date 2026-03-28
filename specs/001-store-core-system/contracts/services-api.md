# Services API Contract: lepetitbazar

**Branch**: `001-store-core-system` | **Date**: 2026-03-28

Each service file lives in `src/services/`. All functions are async and return data
or throw an error. No Supabase calls exist anywhere outside these files. Error
propagation: throw on failure, let the calling component handle display.

Currency: all `price` / `amount` values are `number` (JS) representing TND with
3 decimal places (e.g., `125.500`). Display via `formatCurrency()` in `src/lib/currency.js`.

---

## `src/services/auth.js`

```js
// Sign in with email and password. Returns { user, session }.
signIn(email: string, password: string): Promise<{ user, session }>

// Sign out the current user. Clears session.
signOut(): Promise<void>

// Send a password reset email to the given address.
sendPasswordResetEmail(email: string): Promise<void>

// Get the current session and profile (called on app init / route guard).
// Returns null if not authenticated.
getCurrentUser(): Promise<Profile | null>

// Refresh the current session (e.g., after manager changes seller permissions).
// Updates user_metadata from Supabase Auth.
refreshSession(): Promise<Profile | null>
```

---

## `src/services/sellers.js`

```js
// Returns all seller profiles (manager only). Ordered by full_name.
getAllSellers(): Promise<Profile[]>

// Create a new seller account via Supabase Auth Admin API.
// Sets role='seller', initial permissions, is_active=true in user_metadata + profiles.
createSeller(data: {
  full_name: string,
  email: string,
  password: string,
  permissions: string[]   // subset of ['manage_products','manage_categories','view_all_orders']
}): Promise<Profile>

// Update a seller's full_name, is_active status, and/or permissions.
// Writes to profiles table AND user_metadata (for JWT refresh to pick up).
updateSeller(id: string, data: {
  full_name?: string,
  is_active?: boolean,
  permissions?: string[]
}): Promise<Profile>
```

---

## `src/services/products.js`

```js
// Returns all products with joined category name and supplier name.
// Ordered by name. Optionally filterable by category_id.
getAllProducts(filters?: { categoryId?: string }): Promise<Product[]>

// Returns a single product by id.
getProduct(id: string): Promise<Product>

// Create a new product. Returns the created product.
createProduct(data: {
  name: string,
  description?: string,
  selling_price: number,
  cost_price: number,
  stock_quantity: number,
  low_stock_threshold: number,
  category_id: string,
  supplier_id?: string,
  image_url?: string,
  sku?: string
}): Promise<Product>

// Update an existing product. Returns the updated product.
updateProduct(id: string, data: Partial<ProductInput>): Promise<Product>

// Delete a product (manager only). Throws if product is referenced by orders.
deleteProduct(id: string): Promise<void>

// Upload a product image to Supabase Storage.
// Returns the public URL.
uploadProductImage(productId: string, file: File): Promise<string>
```

---

## `src/services/categories.js`

```js
// Returns all categories with product_count (via aggregation).
getAllCategories(): Promise<Category[]>

// Create a new category.
createCategory(data: { name: string, description?: string }): Promise<Category>

// Update a category.
updateCategory(id: string, data: { name?: string, description?: string }): Promise<Category>

// Delete a category (manager only). Throws if products are assigned to it.
deleteCategory(id: string): Promise<void>
```

---

## `src/services/suppliers.js`

```js
// Returns all suppliers ordered by name.
getAllSuppliers(): Promise<Supplier[]>

// Create a new supplier.
createSupplier(data: {
  name: string,
  contact_person?: string,
  phone?: string,
  email?: string,
  address?: string,
  notes?: string
}): Promise<Supplier>

// Update a supplier.
updateSupplier(id: string, data: Partial<SupplierInput>): Promise<Supplier>

// Delete a supplier (manager only). Throws if linked to any products.
deleteSupplier(id: string): Promise<void>
```

---

## `src/services/orders.js`

```js
// Confirm a cart as an order. Calls the confirm_order() Supabase RPC.
// Throws on stock shortage or DB error.
confirmOrder(items: OrderItemInput[]): Promise<{ orderId: string }>

// type OrderItemInput = {
//   product_id: string,
//   product_name: string,
//   unit_price: number,
//   cost_price: number,
//   quantity: number,
//   line_total: number
// }

// Cancel an order (manager only). Calls the cancel_order() Supabase RPC.
cancelOrder(orderId: string): Promise<Order>

// Returns orders visible to the current user.
// Manager: all orders. Seller: own orders only (or all if view_all_orders granted).
// Supports filters: dateFrom, dateTo, sellerId (manager only), status.
getOrders(filters?: {
  dateFrom?: string,     // ISO date string
  dateTo?: string,
  sellerId?: string,
  status?: 'confirmed' | 'cancelled'
}): Promise<Order[]>

// Returns full order with all line items.
getOrderDetail(orderId: string): Promise<OrderDetail>

// Returns orders for dashboard KPIs and seller performance.
// today: orders where created_at >= today 00:00 local time.
// thisMonth: orders where created_at >= first of current month.
getDashboardData(): Promise<{
  revenuToday: number,
  revenueThisMonth: number,
  ordersToday: number,
  supplierSpendTotal: number,
  lowStockProducts: LowStockProduct[],
  sellerPerformance: SellerPerformance[]
}>

// Returns the current seller's orders for Daily Income view.
// Filters to today only.
getDailyIncome(): Promise<{
  totalRevenue: number,
  orderCount: number,
  orders: Order[]
}>

// Returns the current seller's orders for Daily Journal view.
// Filters to today only, ordered chronologically, includes full line items.
getDailyJournal(): Promise<{
  orders: OrderDetail[],
  totalRevenue: number,
  orderCount: number
}>
```

---

## Shared TypeScript-style Types (reference only — project uses plain JS)

```
Profile {
  id: string
  full_name: string
  role: 'manager' | 'seller'
  permissions: string[]
  is_active: boolean
  created_at: string
}

Product {
  id: string
  name: string
  description: string | null
  selling_price: number
  cost_price: number
  stock_quantity: number
  low_stock_threshold: number
  category_id: string
  category_name: string    // joined
  supplier_id: string | null
  supplier_name: string | null  // joined
  image_url: string | null
  sku: string | null
  created_at: string
  updated_at: string
  is_low_stock: boolean    // computed: stock_quantity <= low_stock_threshold
}

Category {
  id: string
  name: string
  description: string | null
  product_count: number    // aggregated
  created_at: string
}

Supplier {
  id: string
  name: string
  contact_person: string | null
  phone: string | null
  email: string | null
  address: string | null
  notes: string | null
  created_at: string
}

Order {
  id: string
  seller_id: string
  seller_name: string
  status: 'confirmed' | 'cancelled'
  total_amount: number
  payment_method: 'cash'
  created_at: string
  cancelled_at: string | null
}

OrderDetail extends Order {
  items: OrderItem[]
}

OrderItem {
  id: string
  order_id: string
  product_id: string | null
  product_name: string
  unit_price: number
  cost_price: number
  quantity: number
  line_total: number
}

LowStockProduct {
  id: string
  name: string
  stock_quantity: number
  low_stock_threshold: number
  supplier_name: string | null
}

SellerPerformance {
  seller_id: string
  seller_name: string
  orders_today: number
  revenue_today: number
  orders_this_month: number
  revenue_this_month: number
}
```
