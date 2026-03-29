# Quickstart: lepetitbazar — Store Management System

**Branch**: `001-store-core-system` | **Date**: 2026-03-28

---

## Prerequisites

- Node.js 18+
- A Supabase project (free tier is sufficient)
- Supabase CLI (optional, for local dev): `npm install -g supabase`

---

## 1. Clone and Install

```bash
git clone <repo-url>
cd lepetitbazar-ai
npm install
```

---

## 2. Configure Environment Variables

Copy the example env file and fill in your Supabase project credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_SUPABASE_URL=https://<your-project-id>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

Both values are found in your Supabase project: **Settings → API**.

**Never commit `.env` to source control.**

---

## 3. Set Up the Database

In your Supabase project, open the **SQL Editor** and run the following files in order:

1. `specs/001-store-core-system/contracts/schema.sql`
   — Creates all tables, triggers, and RPC functions.

2. `specs/001-store-core-system/contracts/rls-policies.sql`
   — Enables RLS and defines all access policies.

---

## 4. Create the Manager Account

Supabase does not auto-create a manager. Create it manually:

In the Supabase dashboard → **Authentication → Users → Invite user** (or via SQL):

```sql
-- Run in Supabase SQL Editor after the user signs up for the first time:
UPDATE public.profiles
SET role = 'manager', full_name = 'Store Manager'
WHERE id = '<manager-auth-user-id>';
```

Or, use the Supabase Auth Admin API to create the user with `user_metadata`:
```json
{
  "full_name": "Store Manager",
  "role": "manager",
  "permissions": []
}
```

The `handle_new_user` trigger will populate the `profiles` row automatically.

---

## 5. Set Up Supabase Storage

In your Supabase project → **Storage**:

1. Create a bucket named `product-images`.
2. Set it to **Public** (so image URLs are directly accessible).
3. Add a storage policy: authenticated users with manager role or `manage_products`
   permission can upload; all users can read.

---

## 6. Run the Development Server

```bash
npm run dev
```

The app starts at `http://localhost:5173` (Vite default).

---

## 7. First Login

Navigate to `http://localhost:5173` → you will be redirected to the login page.

Log in with the manager account you created in Step 4.

You should land on the **Dashboard**. From there:
1. Create at least one **Category** (Catalog → Categories)
2. Create at least one **Supplier** (Catalog → Suppliers) — optional
3. Create at least one **Product** (Catalog → Products)
4. Create a **Seller** account (Staff → Sellers)

Then log in as the seller to test the cart flow.

---

## 8. Validate the Setup

Run through the acceptance scenarios from the spec to confirm correct behavior:

- [ ] Seller can log in and land on My Sales
- [ ] Seller can build a cart and confirm an order
- [ ] Stock decrements after order confirmation
- [ ] Manager dashboard shows correct KPIs
- [ ] Manager can cancel an order and verify stock re-increments
- [ ] Manager can grant a seller the `manage_products` permission and verify
      the Products item appears in the seller's sidebar on next page load
- [ ] Seller cannot access `/dashboard` — gets redirected

---

## Key Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build locally |
