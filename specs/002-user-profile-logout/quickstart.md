# Quickstart: User Profile & Logout — End-to-End Validation

**Feature**: 002-user-profile-logout
**Date**: 2026-03-28

## Prerequisites

- Supabase project running with schema from `001-store-core-system`
- At least one manager account and one seller account in `profiles`
- `.env` file with valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- `npm run dev` started (http://localhost:5173)

---

## Scenario 1: Manager sees identity in sidebar

1. Go to `/login`
2. Sign in as a **manager**
3. **Expected**: Sidebar footer shows the manager's full name (white, `text-sm`) and email (gray, `text-xs`)
4. Navigate to `/products` — sidebar footer persists
5. Navigate to `/orders` — sidebar footer persists
6. **Pass criteria**: Name and email visible on all pages without any interaction

---

## Scenario 2: Seller sees their own identity (not another seller's)

1. Go to `/login`
2. Sign in as **Seller A**
3. **Expected**: Sidebar footer shows Seller A's name and email
4. Sign out and sign in as **Seller B**
5. **Expected**: Sidebar footer now shows Seller B's name and email
6. **Pass criteria**: Each seller sees only their own identity

---

## Scenario 3: Desktop sign-out (via sidebar footer)

1. Sign in as any user (desktop viewport ≥1024px)
2. Click "Sign out" in the sidebar footer
3. **Expected**: Redirected to `/login`
4. Press browser back button
5. **Expected**: Stays on `/login` (no re-entry to authenticated route)
6. **Pass criteria**: Session cleared, no back-navigation into the app

---

## Scenario 4: Mobile sign-out (via top bar — viewport < 1024px)

1. Resize browser to 375px wide (or use DevTools mobile mode)
2. Sign in as any user
3. **Expected**: Mobile top bar visible with hamburger (left) + store name + `LogOut` icon (right)
4. Tap the `LogOut` icon **without opening the sidebar**
5. **Expected**: Redirected to `/login`
6. **Pass criteria**: Sign-out reachable in one tap on mobile without sidebar interaction

---

## Scenario 5: Long name / email truncation

1. Create a test account with a very long name (e.g., "Jean-Pierre Bartholomew Durand-Lefebvre") and long email (e.g., "jean.pierre.bartholomew.durand@lepetitbazar.tn")
2. Sign in as that user
3. **Expected**: Name and email both show as single truncated lines — no text overflow, no sidebar width change
4. **Pass criteria**: Layout intact at all viewport widths 375px–1920px

---

## Scenario 6: Empty email edge case

1. Manually set `email = ''` for a test profile row in Supabase
2. Sign in as that user
3. **Expected**: Only the full name is shown; no empty line below it
4. **Pass criteria**: Sidebar footer renders gracefully with name only
