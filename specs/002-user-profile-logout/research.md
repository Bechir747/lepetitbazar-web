# Research: User Profile & Logout in Sidebar

**Feature**: 002-user-profile-logout
**Date**: 2026-03-28
**Status**: Complete — No open unknowns

## Summary

All technical decisions for this feature are resolved by the existing codebase and constitution. No external research was required.

---

## Decision 1: Sign-Out Implementation

**Decision**: Reuse the existing `signOut()` function from `src/services/auth.js`.

**Rationale**: `signOut()` already calls `supabase.auth.signOut()` and clears the Zustand authStore via `clearUser()`. It is the correct single point of responsibility for session termination per Constitution Principle I (Supabase-First) and Principle III (service isolation).

**Alternatives considered**:
- Calling `supabase.auth.signOut()` inline in the component — rejected. Violates Constitution Principle III: all Supabase interactions MUST be in `src/services/`.
- Adding a new `logout()` wrapper — rejected. The existing `signOut()` is already correct; adding a duplicate violates Principle V (simplicity).

---

## Decision 2: User Data Source

**Decision**: Read `user.full_name` and `user.email` directly from Zustand `authStore` via `useAuth()` hook — no additional network request.

**Rationale**: The `profiles` table row is fetched and stored in `authStore` on login and refreshed on every route change (via `Layout.jsx` → `supabase.auth.refreshSession()`). The `email` field was added to `profiles` in the F1 remediation. The data is always current and available synchronously.

**Alternatives considered**:
- Fetching profile on sidebar mount — rejected. Unnecessary network call when data is already in-memory; violates Principle V.

---

## Decision 3: Mobile Sign-Out Placement

**Decision**: Add a `LogOut` icon button to the mobile top bar in `Layout.jsx`, aligned to the right of the store name.

**Rationale**: Clarification Q1 confirmed this as a requirement. The mobile top bar is the only persistent UI element visible on mobile without opening the sidebar. Placing sign-out there ensures it is always reachable in one tap per SC-005 and FR-004.

**Alternatives considered**:
- Sidebar-only sign-out on mobile — rejected by user decision in clarification session.
- Floating action button — rejected. Violates design system (no unconventional patterns per Principle IV).

---

## Decision 4: Post Sign-Out Navigation

**Decision**: Use `navigate('/login', { replace: true })` after `signOut()`.

**Rationale**: `replace: true` removes the current page from the browser history stack, preventing the user from navigating back to an authenticated route after sign-out. This satisfies FR-006 and SC-003. The `ProtectedRoute` component provides a second guard, but `replace: true` ensures the browser history is also clean.

**Alternatives considered**:
- `navigate('/login')` without replace — rejected. Leaves protected route in history; browser back button could attempt to revisit it (though ProtectedRoute would redirect, it creates a poor UX loop).
- `window.location.href = '/login'` — rejected. Forces a full page reload, clearing all React state unnecessarily and violating Principle V (simpler React Router approach works fine).
