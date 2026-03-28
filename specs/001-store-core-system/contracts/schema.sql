-- =============================================================================
-- lepetitbazar — Supabase Database Schema
-- Branch: 001-store-core-system | Date: 2026-03-28
-- Run in Supabase SQL Editor (or via migration tool)
-- =============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles
-- Extends auth.users with role, permissions, and active status.
-- ---------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id            uuid         PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name     text         NOT NULL,
  email         text         NOT NULL DEFAULT '',
  role          text         NOT NULL CHECK (role IN ('manager', 'seller')),
  permissions   text[]       NOT NULL DEFAULT '{}',
  is_active     boolean      NOT NULL DEFAULT true,
  created_at    timestamptz  NOT NULL DEFAULT now()
);

-- Migration (run if profiles table already exists without email column):
-- ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text NOT NULL DEFAULT '';

-- Automatically create a profile row when a new auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role, permissions, is_active)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'seller'),
    ARRAY(SELECT jsonb_array_elements_text(
      COALESCE(NEW.raw_user_meta_data->'permissions', '[]'::jsonb)
    )),
    true
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
CREATE TABLE public.categories (
  id          uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text         NOT NULL UNIQUE,
  description text,
  created_at  timestamptz  NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- suppliers
-- ---------------------------------------------------------------------------
CREATE TABLE public.suppliers (
  id             uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  name           text         NOT NULL UNIQUE,
  contact_person text,
  phone          text,
  email          text,
  address        text,
  notes          text,
  created_at     timestamptz  NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
CREATE TABLE public.products (
  id                  uuid           PRIMARY KEY DEFAULT gen_random_uuid(),
  name                text           NOT NULL,
  description         text,
  selling_price       numeric(12,3)  NOT NULL CHECK (selling_price > 0),
  cost_price          numeric(12,3)  NOT NULL CHECK (cost_price >= 0),
  stock_quantity      integer        NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  low_stock_threshold integer        NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
  category_id         uuid           NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  supplier_id         uuid           REFERENCES public.suppliers(id) ON DELETE SET NULL,
  image_url           text,
  sku                 text           UNIQUE,
  created_at          timestamptz    NOT NULL DEFAULT now(),
  updated_at          timestamptz    NOT NULL DEFAULT now()
);

-- Auto-update updated_at on product changes
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- orders
-- ---------------------------------------------------------------------------
CREATE TABLE public.orders (
  id             uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id      uuid          NOT NULL REFERENCES auth.users(id),
  seller_name    text          NOT NULL,
  status         text          NOT NULL DEFAULT 'confirmed'
                               CHECK (status IN ('confirmed', 'cancelled')),
  total_amount   numeric(12,3) NOT NULL CHECK (total_amount >= 0),
  payment_method text          NOT NULL DEFAULT 'cash',
  created_at     timestamptz   NOT NULL DEFAULT now(),
  cancelled_at   timestamptz
);

-- ---------------------------------------------------------------------------
-- order_items
-- ---------------------------------------------------------------------------
CREATE TABLE public.order_items (
  id           uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     uuid          NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id   uuid          REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text          NOT NULL,
  unit_price   numeric(12,3) NOT NULL CHECK (unit_price > 0),
  cost_price   numeric(12,3) NOT NULL CHECK (cost_price >= 0),
  quantity     integer       NOT NULL CHECK (quantity > 0),
  line_total   numeric(12,3) NOT NULL CHECK (line_total >= 0)
);

-- ---------------------------------------------------------------------------
-- RPC: confirm_order
-- Atomically creates an order + line items + decrements stock.
-- Called by: src/services/orders.js
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.confirm_order(items jsonb)
RETURNS uuid AS $$
DECLARE
  v_order_id    uuid;
  v_seller_name text;
  v_total       numeric(12,3) := 0;
  item          jsonb;
  v_stock       integer;
BEGIN
  -- Get seller name from profiles
  SELECT full_name INTO v_seller_name
  FROM public.profiles
  WHERE id = auth.uid();

  -- Validate stock for every item before touching anything
  FOR item IN SELECT * FROM jsonb_array_elements(items)
  LOOP
    SELECT stock_quantity INTO v_stock
    FROM public.products
    WHERE id = (item->>'product_id')::uuid
    FOR UPDATE;  -- lock row to prevent concurrent oversell

    IF v_stock IS NULL THEN
      RAISE EXCEPTION 'Product % not found', item->>'product_id';
    END IF;

    IF v_stock < (item->>'quantity')::integer THEN
      RAISE EXCEPTION 'Insufficient stock for product %: requested %, available %',
        item->>'product_name',
        item->>'quantity',
        v_stock;
    END IF;

    v_total := v_total + (item->>'line_total')::numeric;
  END LOOP;

  -- Create the order
  INSERT INTO public.orders (seller_id, seller_name, total_amount)
  VALUES (auth.uid(), v_seller_name, v_total)
  RETURNING id INTO v_order_id;

  -- Insert line items and decrement stock
  FOR item IN SELECT * FROM jsonb_array_elements(items)
  LOOP
    INSERT INTO public.order_items
      (order_id, product_id, product_name, unit_price, cost_price, quantity, line_total)
    VALUES (
      v_order_id,
      (item->>'product_id')::uuid,
      item->>'product_name',
      (item->>'unit_price')::numeric,
      (item->>'cost_price')::numeric,
      (item->>'quantity')::integer,
      (item->>'line_total')::numeric
    );

    UPDATE public.products
    SET stock_quantity = stock_quantity - (item->>'quantity')::integer
    WHERE id = (item->>'product_id')::uuid;
  END LOOP;

  RETURN v_order_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ---------------------------------------------------------------------------
-- RPC: cancel_order
-- Atomically cancels an order and re-increments stock.
-- Manager-only (enforced by RLS + application layer).
-- Called by: src/services/orders.js
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.cancel_order(order_id uuid)
RETURNS public.orders AS $$
DECLARE
  v_order public.orders;
  item    public.order_items;
BEGIN
  -- Fetch and lock the order
  SELECT * INTO v_order
  FROM public.orders
  WHERE id = order_id
  FOR UPDATE;

  IF v_order IS NULL THEN
    RAISE EXCEPTION 'Order % not found', order_id;
  END IF;

  IF v_order.status = 'cancelled' THEN
    RAISE EXCEPTION 'Order % is already cancelled', order_id;
  END IF;

  -- Cancel the order
  UPDATE public.orders
  SET status = 'cancelled', cancelled_at = now()
  WHERE id = order_id
  RETURNING * INTO v_order;

  -- Re-increment stock for each line item (skip deleted products)
  FOR item IN
    SELECT * FROM public.order_items WHERE order_id = cancel_order.order_id
  LOOP
    UPDATE public.products
    SET stock_quantity = stock_quantity + item.quantity
    WHERE id = item.product_id;
    -- If product_id is NULL or product was deleted, UPDATE matches 0 rows — that's fine
  END LOOP;

  RETURN v_order;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
