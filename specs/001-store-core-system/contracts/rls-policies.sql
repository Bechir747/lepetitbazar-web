-- =============================================================================
-- lepetitbazar — Row-Level Security Policies
-- Branch: 001-store-core-system | Date: 2026-03-28
-- Run AFTER schema.sql
-- All tables have RLS enabled. No table is accessible without an explicit policy.
-- =============================================================================

-- Helper: get the current user's role from profiles
-- Used in policies to avoid repetitive subqueries.
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Helper: check if current user has a specific permission (or is manager)
CREATE OR REPLACE FUNCTION public.has_permission(perm text)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = true
      AND (role = 'manager' OR perm = ANY(permissions))
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Helper: check if current user is active manager
CREATE OR REPLACE FUNCTION public.is_manager()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'manager'
      AND is_active = true
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Helper: check if current user is active (any role)
CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = true
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- =============================================================================
-- profiles
-- =============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Any authenticated active user can read their own profile
CREATE POLICY "profiles: read own"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() AND is_active = true);

-- Manager can read all profiles (for seller management, dashboard rankings)
CREATE POLICY "profiles: manager reads all"
  ON public.profiles FOR SELECT
  USING (public.is_manager());

-- Manager can insert new seller profiles
CREATE POLICY "profiles: manager inserts"
  ON public.profiles FOR INSERT
  WITH CHECK (public.is_manager());

-- Manager can update any profile (permissions, is_active, full_name)
CREATE POLICY "profiles: manager updates"
  ON public.profiles FOR UPDATE
  USING (public.is_manager());

-- No one can delete profiles (seller accounts are never permanently deleted)
-- (No DELETE policy = deletions are blocked for all users)

-- =============================================================================
-- categories
-- =============================================================================
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- All active users can read categories (needed for product form dropdowns + cart)
CREATE POLICY "categories: active users read"
  ON public.categories FOR SELECT
  USING (public.is_active_user());

-- Manager OR seller with manage_categories can insert
CREATE POLICY "categories: manager or permitted seller inserts"
  ON public.categories FOR INSERT
  WITH CHECK (public.has_permission('manage_categories'));

-- Manager OR seller with manage_categories can update
CREATE POLICY "categories: manager or permitted seller updates"
  ON public.categories FOR UPDATE
  USING (public.has_permission('manage_categories'));

-- Only manager can delete (sellers with manage_categories can NOT delete)
CREATE POLICY "categories: manager deletes"
  ON public.categories FOR DELETE
  USING (public.is_manager());

-- =============================================================================
-- suppliers
-- =============================================================================
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

-- All active users can read suppliers (needed for product form dropdowns)
CREATE POLICY "suppliers: active users read"
  ON public.suppliers FOR SELECT
  USING (public.is_active_user());

-- Only manager can insert, update, delete
CREATE POLICY "suppliers: manager inserts"
  ON public.suppliers FOR INSERT
  WITH CHECK (public.is_manager());

CREATE POLICY "suppliers: manager updates"
  ON public.suppliers FOR UPDATE
  USING (public.is_manager());

CREATE POLICY "suppliers: manager deletes"
  ON public.suppliers FOR DELETE
  USING (public.is_manager());

-- =============================================================================
-- products
-- =============================================================================
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- All active users can read products (needed for cart search)
CREATE POLICY "products: active users read"
  ON public.products FOR SELECT
  USING (public.is_active_user());

-- Manager OR seller with manage_products can insert
CREATE POLICY "products: manager or permitted seller inserts"
  ON public.products FOR INSERT
  WITH CHECK (public.has_permission('manage_products'));

-- Manager OR seller with manage_products can update
CREATE POLICY "products: manager or permitted seller updates"
  ON public.products FOR UPDATE
  USING (public.has_permission('manage_products'));

-- Only manager can delete products
CREATE POLICY "products: manager deletes"
  ON public.products FOR DELETE
  USING (public.is_manager());

-- =============================================================================
-- orders
-- =============================================================================
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Manager sees all orders; seller sees only own orders UNLESS view_all_orders granted
CREATE POLICY "orders: read"
  ON public.orders FOR SELECT
  USING (
    public.is_active_user()
    AND (
      public.is_manager()
      OR seller_id = auth.uid()
      OR public.has_permission('view_all_orders')
    )
  );

-- Any active user can insert orders (sellers create orders for themselves)
-- The confirm_order() RPC handles insertion — SECURITY DEFINER bypasses this policy
-- This policy covers direct inserts if ever needed
CREATE POLICY "orders: active users insert"
  ON public.orders FOR INSERT
  WITH CHECK (
    public.is_active_user()
    AND seller_id = auth.uid()
  );

-- Only manager can update orders (for cancellation)
-- cancel_order() RPC uses SECURITY DEFINER, but this covers direct updates
CREATE POLICY "orders: manager updates"
  ON public.orders FOR UPDATE
  USING (public.is_manager());

-- No one can delete orders
-- (No DELETE policy = deletions blocked for all users)

-- =============================================================================
-- order_items
-- =============================================================================
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Read follows the same rule as orders: join via order
CREATE POLICY "order_items: read"
  ON public.order_items FOR SELECT
  USING (
    public.is_active_user()
    AND EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND (
          public.is_manager()
          OR o.seller_id = auth.uid()
          OR public.has_permission('view_all_orders')
        )
    )
  );

-- Inserts only via confirm_order() RPC (SECURITY DEFINER) — disable direct inserts
-- This policy restricts direct inserts to manager for safety (RPC bypasses it anyway)
CREATE POLICY "order_items: insert via rpc only"
  ON public.order_items FOR INSERT
  WITH CHECK (public.is_manager());

-- No updates or deletes on order_items (immutable after creation)
-- (No UPDATE/DELETE policies = blocked for all users except SECURITY DEFINER RPCs)
