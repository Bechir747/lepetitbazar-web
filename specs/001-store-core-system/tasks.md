---
description: "Task list for lepetitbazar — Store Management System"
---

# Tasks: lepetitbazar — Store Management System

**Input**: Design documents from `/specs/001-store-core-system/`
**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅ | contracts/ ✅

**Tests**: No testing tasks — testing infrastructure is explicitly excluded (Constitution Principle V).

**Organization**: Tasks are grouped by user story to enable independent implementation
and testing of each story. No story depends on a later story — all stories depend only
on Phase 2 (Foundational) being complete.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies within the phase)
- **[Story]**: Which user story this task belongs to (US1–US5)
- File paths are relative to repository root

---

## Phase 1: Setup

**Purpose**: Initialize the project with all required dependencies and configuration.

- [X] T001 Initialize Vite + React project: run `npm create vite@latest . -- --template react`, then install dependencies — `react-router-dom`, `zustand`, `tailwindcss`, `postcss`, `autoprefixer`, `lucide-react`, `@supabase/supabase-js` — in `package.json`
- [X] T002 Configure Tailwind CSS in `tailwind.config.js` with custom color tokens: `primary: '#732635'`, `bg-light: '#f8f6f6'`, `bg-dark: '#1e1416'`; initialize `src/index.css` with Tailwind directives and base font (sans-serif)
- [X] T003 [P] Create `.env.example` with placeholder keys `VITE_SUPABASE_URL=` and `VITE_SUPABASE_ANON_KEY=`; add `.env` to `.gitignore`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database infrastructure, shared utilities, auth, routing, and layout shell.
All user story implementations depend on this phase being complete.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

### Database (run in Supabase SQL Editor)

- [X] T004 Apply `specs/001-store-core-system/contracts/schema.sql` to the Supabase project — creates tables (`profiles`, `categories`, `suppliers`, `products`, `orders`, `order_items`), triggers (`handle_new_user`, `set_updated_at`), and RPC functions (`confirm_order`, `cancel_order`)
- [X] T005 Apply `specs/001-store-core-system/contracts/rls-policies.sql` to the Supabase project — enables RLS on all tables and creates all access policies and helper functions (`is_manager`, `has_permission`, `is_active_user`, `current_user_role`)

### Shared Libraries

- [X] T006 [P] Create `src/lib/supabase.js` — initialize and export the Supabase client using `import.meta.env.VITE_SUPABASE_URL` and `import.meta.env.VITE_SUPABASE_ANON_KEY`; never hardcode keys
- [X] T007 [P] Create `src/lib/currency.js` — export `formatCurrency(amount)` that returns a string in the format `"DT X.XXX"` (Tunisian Dinar, 3 decimal places, e.g., `"DT 125.500"`)

### Global State (Zustand)

- [X] T008 [P] Create `src/store/authStore.js` — Zustand store with state: `{ user: null, role: null, permissions: [], isLoading: true }`; actions: `setUser(profile)`, `clearUser()`, `setLoading(bool)`
- [X] T009 [P] Create `src/store/cartStore.js` — Zustand store with state: `{ items: [], total: 0 }`; actions: `addItem(product, qty)`, `updateQuantity(productId, qty)`, `removeItem(productId)`, `clearCart()`; `total` is recomputed from items on every mutation

### Hooks

- [X] T010 [P] Create `src/hooks/useAuth.js` — reads from `authStore`; returns `{ user, role, permissions, isAuthenticated, isLoading }` — no logic, pure selector
- [X] T011 [P] Create `src/hooks/usePermission.js` — `usePermission(permission)` reads `role` and `permissions` from `authStore`; returns `true` if role is `"manager"` OR `permission` is in the permissions array AND user is active; returns `false` otherwise

### Shared UI Components

- [X] T012 [P] Create `src/components/ui/LoadingSpinner.jsx` — centered spinner using Tailwind animate-spin; accepts optional `fullPage` prop to center in viewport
- [X] T013 [P] Create `src/components/ui/EmptyState.jsx` — props: `icon` (Lucide component), `title`, `description`; renders centered icon + text for empty list states
- [X] T014 [P] Create `src/components/ui/ConfirmDialog.jsx` — modal overlay; props: `isOpen`, `title`, `message`, `onConfirm`, `onCancel`; confirm button uses destructive text-only style; cancel button uses outlined style
- [X] T015 [P] Create `src/components/ui/SearchBar.jsx` — controlled text input with Lucide `Search` icon; props: `value`, `onChange`, `placeholder`; styled with `rounded-md`, no pill corners
- [X] T016 [P] Create `src/components/ui/Notification.jsx` — fixed-position notification queue (top-right); includes `useNotification()` hook that returns `{ notify(message, type) }` where type is `"success"` or `"error"`; auto-dismisses after 4 seconds; uses Zustand or local state

### Layout Shell

- [X] T017 Create `src/components/layout/Sidebar.jsx` — fixed dark sidebar (`bg-dark #1e1416`); renders logo/store name at top; menu items driven by `usePermission` and `useAuth` — manager sees all sections, seller sees only permitted sections; active route highlighted with `primary #732635` indicator; uses Lucide icons for each menu item
- [X] T018 Create `src/components/layout/Layout.jsx` — renders `<Sidebar />` (fixed left) + `<Notification />` + scrollable main content area (`bg-light #f8f6f6`); calls `supabase.auth.refreshSession()` on route change (via `useEffect` with location) to sync permission changes without re-login

### Auth Service and Pages

- [X] T019 Create `src/services/auth.js` — implements: `signIn(email, password)` sets authStore user after login; `signOut()` clears authStore; `sendPasswordResetEmail(email)`; `getCurrentUser()` fetches session + profile row and returns full `Profile` or null; `refreshSession()` calls Supabase refresh and updates authStore
- [X] T020 [P] Create `src/features/auth/LoginPage.jsx` — email + password form; "Forgot password?" link to `/forgot-password`; on submit calls `auth.signIn()`; on success redirects manager → `/dashboard`, seller → `/my-sales`; shows field validation errors and error notification on failure
- [X] T021 [P] Create `src/features/auth/ForgotPasswordPage.jsx` — email input; on submit calls `auth.sendPasswordResetEmail()`; shows success notification; link back to login

### Routing

- [X] T022 Create `src/router/ProtectedRoute.jsx` — wrapper component; props: `allowedRoles` (array), `requiredPermission` (optional string); if not authenticated → redirect to `/login`; if wrong role → redirect to role home (`/dashboard` for manager, `/my-sales` for seller); if missing permission → same redirect
- [X] T023 Create `src/router/AppRouter.jsx` — defines all routes using React Router v6 `<Routes>`; wraps each protected page in `<ProtectedRoute>` with correct `allowedRoles`; public routes: `/login`, `/forgot-password`; protected routes: `/dashboard`, `/products`, `/categories`, `/suppliers`, `/orders`, `/cart`, `/sellers`, `/my-sales`, `/daily-income`, `/daily-journal`
- [X] T024 Create `src/main.jsx` — entry point; wraps `<AppRouter>` in `<BrowserRouter>`; calls `getCurrentUser()` on mount to rehydrate authStore from existing session before rendering

**Checkpoint**: Foundation complete — login works, role-based redirect works, layout
shell renders with correct sidebar, session rehydration on refresh works.

---

## Phase 3: User Story 1 — Seller Processes a Sale (Priority: P1) 🎯 MVP

**Goal**: Seller can search products, build a cart, confirm an order; stock decrements;
order appears in history with full line items.

**Independent Test**: Log in as seller → go to `/cart` → search for a product → add
2 units → confirm → order appears in `/orders` with correct totals and stock is reduced.

### Implementation for User Story 1

- [X] T025 [P] [US1] Create `src/services/products.js` with `getAllProducts(filters?)` (returns all products with joined category name and supplier name, optional `categoryId` filter) and `getProduct(id)` — read-only functions sufficient for cart product search
- [X] T026 [US1] Create `src/services/orders.js` with `confirmOrder(items)` (calls `confirm_order` RPC), `cancelOrder(orderId)` (calls `cancel_order` RPC, manager only), `getOrders(filters?)` (respects RLS — manager gets all, seller gets own), `getOrderDetail(orderId)` (returns order with full `items` array)
- [X] T027 [US1] Build `src/features/orders/CartPage.jsx` — product search input with instant as-you-type filtering (name or SKU); product search results shown as a list; click to add product with quantity selector; cart table showing product name, unit price in DT, quantity (editable), line total in DT; grand total sticky at bottom; stock warning banner when any item qty exceeds available stock (disables Confirm button); "Confirm Order" button with loading state; on success → clear cart, show success notification, redirect to `/orders`; on failure → show error notification, keep cart intact
- [X] T028 [US1] Build `src/features/orders/OrdersPage.jsx` — table with columns: order ID (truncated), date/time, seller name (manager view only), status badge (`confirmed` = green, `cancelled` = grey), total in DT; filter controls: date range pickers, seller dropdown (manager only); each row clickable to open `OrderDetail`; manager sees cancel button per confirmed order (with `ConfirmDialog`); shows `LoadingSpinner` during fetch, `EmptyState` when no orders match filters
- [X] T029 [US1] Build `src/features/orders/OrderDetail.jsx` — modal or slide-over panel; header: order ID, date, seller name, status, total in DT; line items table: product name, unit price in DT, quantity, line total in DT; close button

**Checkpoint**: User Story 1 fully functional and independently testable. Seller can
process a complete sale. Manager can view and cancel orders.

---

## Phase 4: User Story 2 — Manager Monitors Store Performance (Priority: P2)

**Goal**: Manager dashboard shows 4 KPI cards, low-stock products, and seller performance
rankings using real confirmed-only order data.

**Independent Test**: Log in as manager → go to `/dashboard` → verify KPI cards show
correct figures, low-stock section lists products at or below threshold, seller
performance table ranks sellers correctly by today's and this month's revenue.

### Implementation for User Story 2

- [X] T030 [US2] Add `getDashboardData()` to `src/services/orders.js` — queries: (a) sum of `total_amount` where `status='confirmed'` and `created_at >= today 00:00` for revenue today and order count; (b) same for this month; (c) sum of `cost_price × quantity` across all `order_items` for supplier spend; (d) all products where `stock_quantity <= low_stock_threshold` with supplier name; (e) seller performance grouped by `seller_id` for today and this month — returns all as a single object
- [X] T031 [P] [US2] Build `src/features/dashboard/components/KpiCards.jsx` — 4 KPI cards in a responsive grid: "Revenue Today", "Revenue This Month", "Orders Today", "Supplier Spend"; monetary values displayed with `formatCurrency()`; each card uses consistent card style (white bg, `shadow-sm`, `rounded-md`, generous padding, large bold value)
- [X] T032 [P] [US2] Build `src/features/dashboard/components/LowStockAlerts.jsx` — section with heading; table showing product name, current stock (in red), alert threshold, linked supplier name; `EmptyState` when no products are low; no actions — display only
- [X] T033 [P] [US2] Build `src/features/dashboard/components/SellerPerformance.jsx` — ranked table showing seller name, orders today, revenue today in DT, orders this month, revenue this month in DT; ranked by revenue today descending; `EmptyState` when no sales today
- [X] T034 [US2] Build `src/features/dashboard/DashboardPage.jsx` — calls `getDashboardData()` on mount; renders `KpiCards`, `LowStockAlerts`, `SellerPerformance`; shows `LoadingSpinner` while loading; page title "Dashboard"; layout: KPI cards at top, then two sections below

**Checkpoint**: Manager dashboard fully functional with real data.

---

## Phase 5: User Story 3 — Manager Maintains the Product Catalog (Priority: P3)

**Goal**: Manager (and sellers with granted permissions) can create, edit, delete
products, categories, and suppliers. Product list is searchable and filterable.

**Independent Test**: Log in as manager → create a category → create a supplier →
create a product linked to both → verify product appears in list with stock highlighted
if low → edit the product → attempt to delete the category (blocked — product assigned)
→ delete the product → delete the category (now allowed).

### Implementation for User Story 3

- [X] T035 [P] [US3] Extend `src/services/products.js` with `createProduct(data)`, `updateProduct(id, data)`, `deleteProduct(id)`, `uploadProductImage(productId, file)` (uploads to Supabase Storage bucket `product-images`, returns public URL)
- [X] T036 [P] [US3] Create `src/services/categories.js` — `getAllCategories()` (with `product_count` via COUNT join), `createCategory(data)`, `updateCategory(id, data)`, `deleteCategory(id)` (throws if FK constraint violated — products still assigned)
- [X] T037 [P] [US3] Create `src/services/suppliers.js` — `getAllSuppliers()`, `createSupplier(data)`, `updateSupplier(id, data)`, `deleteSupplier(id)` (throws if FK constraint violated — products still linked)
- [X] T038 [US3] Build `src/features/products/components/ProductRow.jsx` — single `<tr>` row: image thumbnail (placeholder if none), name, SKU, category name, selling price in DT, stock quantity (red text when `stock_quantity <= low_stock_threshold`); edit button (Lucide `Pencil`); delete button (Lucide `Trash2`, manager only, hidden for sellers)
- [X] T039 [US3] Build `src/features/products/ProductForm.jsx` — modal form for create/edit; fields: name (required), description (optional textarea), selling price (required, numeric), cost price (required, numeric), stock quantity (required, integer), low-stock threshold (required, integer), category (required, `<select>` populated from `getAllCategories()`), supplier (optional, `<select>` with blank option), image upload (optional, calls `uploadProductImage` on file select), SKU (optional); required field validation on submit; "Save" primary button, "Cancel" outlined button
- [X] T040 [US3] Build `src/features/products/ProductsPage.jsx` — header with "Products" title and "Add Product" button (visible to manager and sellers with `manage_products`); `SearchBar` filtering by name or SKU (client-side); category filter `<select>`; products table using `ProductRow`; add/edit opens `ProductForm` in a modal; delete uses `ConfirmDialog` (manager only); `LoadingSpinner` on load; `EmptyState` when no products or no search results
- [X] T041 [P] [US3] Build `src/features/categories/CategoryForm.jsx` — modal form; fields: name (required), description (optional); validation; "Save" and "Cancel" buttons
- [X] T042 [US3] Build `src/features/categories/CategoriesPage.jsx` — table with columns: name, description, product count; "Add Category" button (manager + sellers with `manage_categories`); edit opens `CategoryForm`; delete uses `ConfirmDialog` (manager only) — if delete fails due to FK constraint, show error notification "Cannot delete: products are assigned to this category"; `SearchBar` filtering by name; `EmptyState` when empty
- [X] T043 [P] [US3] Build `src/features/suppliers/SupplierForm.jsx` — modal form; fields: name (required), contact person, phone, email, address, notes (all optional); validation on name; "Save" and "Cancel" buttons
- [X] T044 [US3] Build `src/features/suppliers/SuppliersPage.jsx` — table with columns: name, contact person, phone, email; `SearchBar` filtering by name; "Add Supplier" button (manager only); edit opens `SupplierForm`; delete uses `ConfirmDialog` (manager only) — if delete fails due to FK constraint, show error notification "Cannot delete: products are linked to this supplier"; `EmptyState` when empty

**Checkpoint**: Full catalog management functional. Products link to categories and
suppliers. Low-stock highlighting works. Permission-gated actions verified.

---

## Phase 6: User Story 4 — Manager Controls Seller Access (Priority: P4)

**Goal**: Manager creates seller accounts, sets permissions, deactivates sellers;
changes take effect on the seller's next page load without re-login.

**Independent Test**: Create a seller with no permissions → log in as seller, verify
only My Sales / Daily Income / Daily Journal in sidebar → as manager, grant
`manage_products` → seller reloads → Products appears in sidebar → manager deactivates
seller → seller's next login is blocked.

### Implementation for User Story 4

- [X] T045 [US4] Create `src/services/sellers.js` — `getAllSellers()` (reads `profiles` where `role='seller'`, ordered by `full_name`); `createSeller(data)` (calls Supabase Auth Admin `signUp` with `user_metadata` containing `role`, `full_name`, `permissions` — the `handle_new_user` trigger creates the profiles row); `updateSeller(id, data)` (updates `profiles` row for `full_name`, `is_active`, `permissions` — also invalidates the seller's session token via Supabase Admin API so JWT refresh picks up new metadata)
- [X] T046 [US4] Build `src/features/sellers/SellerForm.jsx` — modal form; fields: full name (required), email (required, create-only), password (required, create-only, hidden on edit), is_active toggle (edit-only), permission checkboxes: "Can manage products (add/edit only)", "Can manage categories (add/edit only)", "Can view all orders"; "Save" primary button, "Cancel" outlined button; validation on required fields
- [X] T047 [US4] Build `src/features/sellers/SellersPage.jsx` — table with columns: name, email, status badge (Active/Inactive), permission tags; "Add Seller" button (manager only); each row has "Edit" button that opens `SellerForm`; no delete button (accounts are never permanently deleted); `SearchBar` filtering by name or email; `EmptyState` when no sellers; success notification on save

**Checkpoint**: Full seller lifecycle management functional. Permission changes
reflected in seller's UI on next page load.

---

## Phase 7: User Story 5 — Seller Tracks Personal Performance (Priority: P5)

**Goal**: Seller sees their own sales history, today's earnings summary, and a
chronological journal of today's transactions.

**Independent Test**: Log in as seller → go to `/my-sales` → verify only own orders
shown, filtered to current month → go to `/daily-income` → verify total matches sum
of today's confirmed orders → go to `/daily-journal` → verify chronological list of
today's orders with products and summary footer.

### Implementation for User Story 5

- [X] T048 [US5] Add `getDailyIncome()` and `getDailyJournal()` to `src/services/orders.js` — `getDailyIncome()`: queries current seller's confirmed orders today (created_at >= today 00:00), returns `{ totalRevenue, orderCount, orders }`; `getDailyJournal()`: same date filter, includes full line items per order, ordered by `created_at` ascending, returns `{ orders, totalRevenue, orderCount }`
- [X] T049 [P] [US5] Build `src/features/my-sales/MySalesPage.jsx` — orders table for current seller: columns order ID, date/time, item count, total in DT; default filter: current month; date range filter controls; click row opens `OrderDetail` modal (reused from US1); `LoadingSpinner`; `EmptyState` with message "No sales found for the selected period"
- [X] T050 [P] [US5] Build `src/features/daily-income/DailyIncomePage.jsx` — large prominent display of total revenue today using `formatCurrency()`; order count today; mini table of today's orders (time, order ID truncated, total in DT); `LoadingSpinner`; `EmptyState` for zero orders shows "No sales yet today" — not an error state
- [X] T051 [P] [US5] Build `src/features/daily-journal/DailyJournalPage.jsx` — ordered list of today's confirmed orders (earliest first); each entry shows: time, order ID, products list (name × quantity per line), order total in DT; summary footer with total orders count and total revenue in DT; no action buttons — read-only; `LoadingSpinner`; `EmptyState` for zero orders

**Checkpoint**: All three seller performance views independently functional with
accurate data scoped to the current seller.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Verify the whole system holds together — mobile, security, UX consistency.

- [X] T052 Audit all 13 pages for mobile responsiveness at 375px viewport: sidebar collapses or becomes a hamburger menu on small screens; tables scroll horizontally within a wrapper; forms stack vertically; no horizontal overflow on any page — fix any issues found
- [X] T053 [P] Audit `src/components/layout/Sidebar.jsx` — verify every menu item visibility is driven by `usePermission()` or role check from `useAuth()`; no hardcoded conditionals or inline role strings that bypass the hook
- [X] T054 [P] Audit all list pages (products, categories, suppliers, orders, sellers, my-sales) — verify `SearchBar` is present, `EmptyState` renders when data is absent, `LoadingSpinner` shows during fetch
- [X] T055 [P] Audit all forms and action buttons — verify required field validation prevents submission, `ConfirmDialog` appears before all destructive actions, success and error `Notification` fires on every async operation outcome
- [X] T056 Run quickstart.md end-to-end validation: create manager account → create category → create supplier → create product → create seller → log in as seller → confirm order → verify stock decremented → log in as manager → cancel order → verify stock re-incremented and order marked cancelled → grant seller `manage_products` → log in as seller → verify Products in sidebar

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 complete — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Phase 2 — no dependency on other stories
- **US2 (Phase 4)**: Depends on Phase 2 — no dependency on other stories
- **US3 (Phase 5)**: Depends on Phase 2 — no dependency on other stories
- **US4 (Phase 6)**: Depends on Phase 2 — no dependency on other stories
- **US5 (Phase 7)**: Depends on Phase 2 — no dependency on other stories (reuses `orders.js` extended in US1)
- **Polish (Phase 8)**: Depends on all desired stories being complete

### User Story Cross-Dependencies

- **US5** reuses `src/features/orders/OrderDetail.jsx` from US1 — US5 implementation
  should start after US1 is complete, or stub the import temporarily
- **US2** depends on `getDashboardData()` added to `orders.js` — can be developed
  independently after the orders table exists (Phase 2)
- All other stories are fully independent of each other

### Within Each Phase

- Tasks marked [P] can run in parallel
- Database tasks (T004, T005) must complete before any feature can be tested end-to-end
- Auth service (T019) before auth pages (T020, T021)
- Sidebar (T017) before Layout (T018)
- ProtectedRoute (T022) before AppRouter (T023) before main.jsx (T024)

---

## Parallel Opportunities

### Phase 2 Foundational — concurrent tracks

```
Track A (DB):    T004 → T005
Track B (Lib):   T006 [P], T007 [P]
Track C (State): T008 [P], T009 [P]  →  T010 [P], T011 [P]
Track D (UI):    T012 [P], T013 [P], T014 [P], T015 [P], T016 [P]
Track E (Layout):T017  →  T018
Track F (Auth):  T019  →  T020 [P], T021 [P]
Track G (Router):T022  →  T023  →  T024
```

### Phase 3 (US1) — parallel opportunities

```
T025 [P] (products service read) — in parallel with:
T026     (orders service)        — then:
T027     (CartPage)
T028     (OrdersPage)
T029     (OrderDetail)
```

### Phase 4 (US2) — sequential by design

```
T030 (getDashboardData) → T031 [P], T032 [P], T033 [P] → T034 (DashboardPage)
```

### Phase 5 (US3) — parallel service creation, then sequential pages

```
T035 [P], T036 [P], T037 [P]  (services — fully parallel)
T038 → T039 → T040             (products chain)
T041 [P] → T042                (categories)
T043 [P] → T044                (suppliers)
```

### Phase 7 (US5) — mostly parallel

```
T048 → T049 [P], T050 [P], T051 [P]
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks everything)
3. Complete Phase 3: User Story 1 (cart + orders)
4. **STOP and VALIDATE**: Seller logs in, processes a sale, sees it in history
5. Demo to store owner — system is usable for basic selling

### Incremental Delivery

1. Setup + Foundational → login works, layout renders
2. + US1 → sellers can process sales (MVP!)
3. + US2 → manager can monitor performance
4. + US3 → catalog management available
5. + US4 → seller accounts managed by manager
6. + US5 → sellers track their own performance
7. + Polish → production-ready

---

## Notes

- [P] = different files, no intra-phase dependencies — safe to parallelize
- [US#] label maps each task to a user story for traceability
- T004 and T005 are SQL runs in Supabase dashboard — not code tasks
- Currency: always call `formatCurrency()` from `src/lib/currency.js` — never format manually
- Colors: always use Tailwind custom tokens (`bg-dark`, `bg-light`, `primary`) — never raw hex values in JSX
- Every service function must throw on error — let the component handle the notification
- `ConfirmDialog` is required before every delete and deactivate action — no silent destructive operations
- `usePermission()` hook is the single source of truth for access checks in the UI — no inline role strings
