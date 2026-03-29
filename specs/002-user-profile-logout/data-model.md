# Data Model: User Profile & Logout

**Feature**: 002-user-profile-logout
**Date**: 2026-03-28

## Summary

This feature introduces **no new database tables, columns, or RLS policies**. It is a UI-only feature that reads existing data already present in the `profiles` table and authStore.

---

## Existing Entity Used: `profiles`

Already defined in `specs/001-store-core-system/contracts/schema.sql`. Relevant fields:

| Column       | Type        | Description                          |
|--------------|-------------|--------------------------------------|
| `id`         | uuid        | Primary key — matches auth.users.id  |
| `full_name`  | text        | Displayed in sidebar footer          |
| `email`      | text        | Displayed in sidebar footer          |
| `role`       | text        | `'manager'` or `'seller'`            |
| `is_active`  | boolean     | Used by `usePermission` hook         |

### Data Flow

```
Supabase auth.users
    ↓ login / refreshSession
profiles table (fetchProfile)
    ↓ setUser(profile)
Zustand authStore { user, role, permissions }
    ↓ useAuth() hook
Sidebar.jsx → displays user.full_name, user.email
Layout.jsx  → sign-out button (no data reads)
```

## No Schema Changes Required

The `email` column was added to `profiles` during the 001-store-core-system feature (F1 remediation). The `handle_new_user` trigger already populates it from `auth.users.email`. No migration is needed for this feature.
