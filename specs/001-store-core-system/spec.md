# Feature Specification: lepetitbazar — Store Management System

**Feature Branch**: `001-store-core-system`
**Created**: 2026-03-28
**Status**: Draft
**Input**: Full system specification for lepetitbazar retail store management

---

## Overview

lepetitbazar is a store management system for a physical multi-category retail store.
It is used daily by a store owner (Manager) and their workers (Sellers). The system
gives the Manager complete control over the store, while providing Sellers a focused,
minimal interface to process sales and track their own performance.

Two distinct roles exist:
- **Manager**: full access to all features, analytics, staff, and configuration.
- **Seller**: restricted by default to their own sales workflow and personal
  performance views, with optional expanded access granted per-seller by the Manager.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Seller Processes a Sale (Priority: P1)

A seller opens the cart screen, searches for products, adds them with quantities,
reviews the totals, and confirms the order. The sale is recorded instantly with all
line items, prices at time of sale, and the seller's identity. Stock is decremented.

**Why this priority**: Processing sales is the core daily function of the system.
Without this, the system delivers no value to the selling staff.

**Independent Test**: A seller can log in, build a cart with at least two products,
confirm the order, and see the order appear in their sales history — without any
other management feature being implemented.

**Acceptance Scenarios**:

1. **Given** a logged-in seller on the cart screen, **When** they search for a
   product by name and add it with a quantity of 2, **Then** the cart shows the
   product, unit price, quantity (2), line total, and updated grand total.

2. **Given** a seller with a populated cart, **When** they click "Confirm Order",
   **Then** the order is saved with all line items and prices, stock is decremented,
   the cart is cleared, and a success notification is shown.

3. **Given** a seller adding a product that has only 3 units in stock, **When**
   they attempt to set quantity to 5, **Then** a stock warning is displayed and the
   order cannot be confirmed in that state.

4. **Given** a seller whose order confirmation fails due to a connection error,
   **When** the error occurs, **Then** the cart remains intact and an error
   notification is shown — no partial save occurs.

5. **Given** a confirmed order, **When** the seller views their sales history,
   **Then** the new order appears with its ID, timestamp, item count, and total.

---

### User Story 2 — Manager Monitors Store Performance (Priority: P2)

The manager opens the dashboard and immediately sees the store's financial and
operational health: revenue figures, order counts, supplier spend, which products
are running low, and how each seller is performing.

**Why this priority**: The manager's primary need is store-wide visibility. This
drives daily decisions about restocking, staff performance, and financials.

**Independent Test**: The manager can log in and see a dashboard populated with
KPI cards, low-stock alerts, and seller performance rankings, independent of any
catalog management features.

**Acceptance Scenarios**:

1. **Given** a logged-in manager, **When** they land on the dashboard, **Then** they
   see 4 KPI cards: total revenue today, total revenue this month, number of orders
   today, and total supplier spend.

2. **Given** a product whose stock is at or below its alert threshold, **When** the
   manager views the dashboard, **Then** that product appears in the Low Stock Alerts
   section with its name, current stock, threshold, and linked supplier name.

3. **Given** multiple sellers have confirmed orders today, **When** the manager views
   the performance section, **Then** sellers are ranked by revenue descending, each
   showing their name, order count, and total revenue for today and this month.

4. **Given** no orders exist today, **When** the manager views the dashboard, **Then**
   KPI cards show zero values and the performance section shows an empty state — no
   errors or blank panels.

---

### User Story 3 — Manager Maintains the Product Catalog (Priority: P3)

The manager creates and manages categories, suppliers, and products. They can also
grant trusted sellers the ability to add and edit (but never delete) products and
categories.

**Why this priority**: The catalog must be populated before selling can begin.
Category and supplier management are direct prerequisites for product creation.

**Independent Test**: The manager can create a category, create a supplier, then
create a product linked to both, and see it appear in the searchable product list —
independently of the order or seller management features.

**Acceptance Scenarios**:

1. **Given** a manager on the product list, **When** they search by product name,
   **Then** only matching products are shown; when the search is cleared, all
   products return.

2. **Given** a product with stock ≤ its alert threshold, **When** the manager views
   the product list, **Then** that product's stock count is highlighted in red.

3. **Given** a manager submitting the product form without a required field,
   **Then** the form shows a field-level validation error and does not submit.

4. **Given** a manager attempting to delete a product, **When** they click delete,
   **Then** a confirmation dialog appears and the product is only removed after
   explicit confirmation.

5. **Given** a category that has products assigned to it, **When** the manager
   attempts to delete that category, **Then** the deletion is blocked with a message
   explaining why.

6. **Given** a supplier linked to one or more products, **When** the manager
   attempts to delete that supplier, **Then** the deletion is blocked with a message
   explaining why.

---

### User Story 4 — Manager Controls Seller Access (Priority: P4)

The manager creates new seller accounts, sets their initial permissions, and can
later update permissions or deactivate sellers who leave. All changes take immediate
effect without requiring the affected seller to log out.

**Why this priority**: Role-based access is a prerequisite for the multi-user system
to operate securely. Without it, sellers could access sensitive store data.

**Independent Test**: The manager can create a seller account, verify the seller
sees only their default screens, grant a permission, and confirm the seller's
sidebar updates on next page load — without requiring other management features.

**Acceptance Scenarios**:

1. **Given** a manager creating a new seller with name, email, password, and no
   optional permissions, **When** they save, **Then** the seller appears in the
   list and can log in with the provided credentials.

2. **Given** a seller without the "view_all_orders" permission, **When** they
   navigate to the Orders section, **Then** they see only their own orders.

3. **Given** a manager granting a seller the "manage_products" permission and saving,
   **When** the seller reloads their page, **Then** the Products item appears in
   their sidebar and they can add/edit but not delete products.

4. **Given** a manager deactivating a seller, **When** that seller attempts to log
   in, **Then** they are denied access and shown an appropriate message.

5. **Given** a deactivated seller, **When** the manager views order history,
   **Then** that seller's historical orders remain visible and unaltered.

---

### User Story 5 — Seller Tracks Personal Performance (Priority: P5)

A seller can review their entire sales history, see how much they earned today,
and read a chronological journal of today's sales as a shift-end summary.

**Why this priority**: Personal performance views are the seller's default experience
— motivated sellers need this data daily. It requires no manager interaction.

**Independent Test**: A seller can navigate between "My Sales", "Daily Income",
and "Daily Journal" and see accurate data from their own confirmed orders, without
any store-wide data being visible.

**Acceptance Scenarios**:

1. **Given** a logged-in seller on "My Sales", **When** the page loads, **Then**
   only their own orders are shown, filtered to the current month by default.

2. **Given** a seller who confirmed 3 orders today totaling a known amount, **When**
   they view "Daily Income", **Then** the total revenue and order count match exactly,
   and a mini table lists those 3 orders with time, ID, and total.

3. **Given** a seller viewing "Daily Journal", **When** they check the page, **Then**
   all of today's orders appear in chronological order, each showing time, order ID,
   products with quantities, and total — with a summary footer.

4. **Given** a seller clicking on any order in "My Sales", **When** the detail opens,
   **Then** the full list of line items (product name, quantity, unit price, line
   total) is displayed.

5. **Given** a seller who made no sales today, **When** they view "Daily Income" or
   "Daily Journal", **Then** they see a zero/empty state — not an error.

---

### Edge Cases

- What if a seller's session is active when the manager revokes a permission? The
  permission loss must be enforced on the next server-side action or page reload —
  the seller must not retain access mid-session indefinitely.
- What if a product is deleted while it appears in a historical order? The order
  record must remain intact, preserving the original product name and price.
- What if a seller is deactivated mid-session? Their next authenticated action must
  be rejected; a session refresh must result in logout.
- What if two sellers confirm orders for the same product simultaneously and the
  combined quantity exceeds available stock? The system must prevent overselling —
  at minimum, one of the orders must fail with a stock error.
- What if the connection drops exactly during order confirmation? The cart must
  remain intact and the seller must see a clear error message. No silent data loss.
- What if there are no orders today? All KPI and performance sections on the
  dashboard must show zero values with appropriate empty states, not blank panels.
- What if a category or supplier name already exists? The form must show a
  validation error on duplicate submission.
- What if the manager cancels an order and the products involved have since been
  deleted? Stock re-increment must still be attempted for existing products; products
  no longer in the catalog are silently skipped (their removal is already irreversible).
- What if a seller tries to cancel an order? Cancellation is manager-only; the
  action must not be available in the seller's interface.

---

## Clarifications

### Session 2026-03-28

- Q: Can a confirmed order be cancelled? → A: Manager can cancel an order — stock is re-incremented, but the order remains in history marked "cancelled".
- Q: How does the Manager recover access if their password is lost? → A: "Forgot password?" link on the login page sends a reset email to the registered manager address.
- Q: Which currency does the system use for all monetary values? → A: TND (Tunisian Dinar).

---

## Requirements *(mandatory)*

### Functional Requirements

**Authentication & Access Control**

- **FR-001**: The system MUST provide a single login screen for all users using
  email and password credentials.
- **FR-002**: After successful login, the system MUST redirect the user to their
  role-appropriate home page: Manager → Dashboard, Seller → My Sales.
- **FR-003**: The system MUST redirect any user who attempts to access an
  unauthorized route back to their correct home page.
- **FR-004**: Seller accounts MUST only be creatable by the Manager. Self-registration
  is not permitted.
- **FR-004a**: The login page MUST include a "Forgot password?" link that sends a
  password reset email to the registered address. This applies to all users
  (Manager and Sellers).
- **FR-005**: Permission changes saved by the Manager MUST take effect for the
  affected seller without requiring that seller to log out and log back in.
- **FR-006**: Deactivated sellers MUST be blocked from logging in.

**Product Management**

- **FR-007**: The system MUST display a searchable list of all products, filterable
  by category.
- **FR-008**: Each product record MUST contain: name, description (optional), selling
  price, cost/purchase price, stock quantity, low-stock alert threshold, category,
  supplier (optional), image (optional), and SKU/barcode (optional).
- **FR-009**: The system MUST visually highlight a product's stock count in red when
  stock is at or below the alert threshold.
- **FR-010**: Product deletion MUST require a confirmation step and MUST be restricted
  to the Manager role.
- **FR-011**: When an order is confirmed, the system MUST automatically decrement
  stock for each product line item in the order.

**Category Management**

- **FR-012**: Each category MUST have a name and an optional description.
- **FR-013**: The category list MUST display how many products are assigned to each
  category.
- **FR-014**: The system MUST prevent deletion of a category that has products
  currently assigned to it, and MUST display a reason to the user.
- **FR-015**: Category deletion MUST be restricted to the Manager role.

**Supplier Management**

- **FR-016**: Each supplier record MUST contain: name, contact person, phone, email,
  address, and notes.
- **FR-017**: The system MUST prevent deletion of a supplier that is linked to any
  existing product, and MUST display a reason to the user.
- **FR-018**: Supplier management MUST be restricted to the Manager role.

**Cart & Order Flow**

- **FR-019**: The cart screen MUST allow product search by name or SKU with instant
  (as-you-type) filtering.
- **FR-020**: The cart MUST display for each line item: product name, unit price,
  quantity, and line total. The grand total MUST always be visible.
- **FR-021**: The system MUST display a warning and prevent order confirmation when
  a requested quantity exceeds available stock for any line item.
- **FR-022**: A confirmed order MUST record: all line items with unit prices at time
  of sale, grand total, seller identity, timestamp, and payment method (cash).
- **FR-023**: The cart MUST be cleared only after a successful order confirmation.
  Network or server errors MUST leave the cart intact.

**Orders List**

- **FR-024**: The Manager MUST be able to view all orders from all sellers, with
  filters for date range and seller.
- **FR-024a**: The Manager MUST be able to cancel any confirmed order. Cancellation
  MUST re-increment stock for every line item in the order, and MUST require a
  confirmation step before proceeding.
- **FR-024b**: Cancelled orders MUST remain in order history with a visible
  "Cancelled" status. They MUST be excluded from all revenue and performance
  calculations (KPI cards, seller rankings, Daily Income, My Sales totals).
- **FR-025**: A Seller without the "view_all_orders" permission MUST see only their
  own orders.
- **FR-026**: Any order in any list MUST be clickable to reveal its complete line items.

**Dashboard**

- **FR-027**: The dashboard MUST display 4 KPI cards: total revenue today, total
  revenue this month, number of orders today, and total supplier spend (calculated
  as total cost price of all confirmed orders).
- **FR-028**: The dashboard MUST list all products whose stock is at or below their
  alert threshold, showing: product name, current stock, threshold, and linked
  supplier.
- **FR-029**: The dashboard MUST rank all sellers by total revenue for today and
  this month, showing: seller name, order count, and revenue for each period.

**Seller Management**

- **FR-030**: The Manager MUST be able to create a seller account with: full name,
  email, password, and initial optional permissions.
- **FR-031**: The Manager MUST be able to deactivate a seller account (not delete),
  which blocks their login but preserves all historical data.
- **FR-032**: The Manager MUST be able to toggle the following optional permissions
  per seller: `manage_products` (add/edit only), `manage_categories` (add/edit only),
  `view_all_orders`.
- **FR-033**: Seller accounts MUST NEVER be permanently deleted from the system.

**Seller Performance Views**

- **FR-034**: "My Sales" MUST display the seller's own order history filtered to the
  current month by default, with a date range filter available.
- **FR-035**: "Daily Income" MUST show: total revenue today (prominently), total
  orders today, and a mini table of today's orders (time, order ID, total).
- **FR-036**: "Daily Journal" MUST display today's orders in chronological order,
  each showing: time, order ID, products sold (name + quantity), and total — with
  a summary footer. This view MUST be read-only.

**Global UX**

- **FR-037**: Every list view MUST include a search bar.
- **FR-038**: All forms MUST validate required fields before submission and display
  field-level error messages.
- **FR-039**: All destructive actions (delete, deactivate) MUST present a confirmation
  step before proceeding.
- **FR-040**: Every data fetch MUST display a loading indicator while in progress.
- **FR-041**: Every list with no records MUST display a descriptive empty state
  message (not a blank area).
- **FR-042**: Failed operations MUST display an error notification to the user.
- **FR-043**: Successful operations MUST display a success notification to the user.
- **FR-044**: All pages MUST be usable on mobile screen widths without horizontal
  scrolling or overlapping elements.
- **FR-045**: All monetary values MUST be displayed in Tunisian Dinar using the
  "DT" symbol (e.g., "DT 125.500").

### Key Entities

- **User**: Authenticated system user with a role (`manager` or `seller`), name,
  email, active/inactive status, and an optional list of granted permissions
  (sellers only).
- **Product**: A sellable item with selling price, cost price, stock quantity, alert
  threshold, and optional relationships to a Category, Supplier, an image, and a SKU.
- **Category**: A named grouping for products with an optional description.
- **Supplier**: A vendor contact record with name, contact person, phone, email,
  address, and notes.
- **Order**: A sale transaction linked to a Seller; contains one or more Order Line
  Items, a grand total, timestamp, payment method, and a status (`confirmed` or
  `cancelled`). Only the Manager can cancel an order.
- **Order Line Item**: A product entry within an Order; records the product reference,
  quantity, and unit price at time of sale (immutable after confirmation).

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A seller can search for a product, add it to the cart, and confirm a
  sale in under 60 seconds from opening the cart screen.
- **SC-002**: The manager dashboard loads and displays all KPI data within 3 seconds
  under normal load (≤ 10 concurrent users).
- **SC-003**: Permission changes made by the Manager are reflected in the affected
  seller's sidebar and access controls within one page reload — no re-login required.
- **SC-004**: 100% of order confirmation failures (network error, stock conflict)
  leave the cart intact and present the seller with an error notification; no order
  is partially recorded.
- **SC-005**: A seller cannot access any store-wide financial data (cost prices,
  total revenue, supplier details, other sellers' orders) via direct URL navigation
  or UI interaction.
- **SC-006**: All pages are fully usable at 375px viewport width with no horizontal
  scrolling or element overlap.
- **SC-007**: Stock quantities are accurately updated immediately after order
  confirmation — visible without page refresh.
- **SC-008**: Every list page with no records shows a non-blank empty state message;
  no page displays as empty or broken when data is absent.

---

## Assumptions

- Payment method is always cash. No card, QR, or split payment support is needed.
- There is exactly one Manager account. Multi-manager support is out of scope.
- No invoice, receipt, or print functionality is required — all records are
  digital-only.
- Supplier purchase order documents are out of scope. The supplier directory is a
  contact reference only.
- Product images are stored via a file storage service; the system stores a URL
  reference, not binary data directly.
- All monetary amounts are in Tunisian Dinar (TND). Currency is displayed using
  the "DT" symbol. Multi-currency is out of scope.
- The system requires an active internet connection. Offline usage is not supported.
- The system is internal and staff-only. There is no public-facing storefront.
- Historical order data must never be deleted or modified, even if the associated
  product is later deleted or the seller account is deactivated.
- "Total supplier spend" on the dashboard is calculated as the sum of (cost price ×
  quantity sold) across all confirmed orders — not from formal purchase order records.
- The seller's name and identity are permanently associated with each order, even
  after account deactivation.
