# lepetitbazar-ai Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-03-28

## Active Technologies
- JavaScript (ES2022) — React 18 + React Router v6 (`useNavigate`), Zustand (`authStore`), Lucide React (`LogOut` icon), Supabase client SDK v2 (`supabase.auth.signOut`) (002-user-profile-logout)
- No changes — reads from existing `profiles` table via Zustand authStore (002-user-profile-logout)

- JavaScript (ES2022) — React 18 + React 18, React Router v6, Zustand, Tailwind CSS v3, (001-store-core-system)

## Project Structure

```text
src/
├── features/        # One folder per feature (auth, dashboard, products, ...)
├── services/        # All Supabase queries live here — never in components
├── hooks/           # useAuth.js, usePermission.js
├── components/      # Shared layout (Layout, Sidebar) and UI primitives
├── store/           # Zustand stores: authStore.js, cartStore.js
├── router/          # AppRouter.jsx, ProtectedRoute.jsx
└── lib/             # supabase.js (client init), currency.js (formatCurrency)

specs/001-store-core-system/  # Full design docs for current feature
```

## Commands

```bash
npm run dev      # Start Vite dev server (localhost:5173)
npm run build    # Production build
npm run preview  # Preview production build
```

## Code Style

- Functional React components + hooks only. No class components.
- All Supabase queries in `src/services/` — never inline in components.
- Use `usePermission(permission)` hook for all role/access checks.
- Currency: always use `formatCurrency(amount)` from `src/lib/currency.js` — TND, "DT" prefix, 3 decimal places.
- Colors: primary `#732635`, bg-light `#f8f6f6`, bg-dark `#1e1416` — no arbitrary values.
- Tailwind: `rounded-md` only, `shadow-sm` max, no gradients, no heavy animations.
- Buttons: solid primary = main action, outlined = secondary, text-only = destructive.
- Every async component must handle loading and error states.

## Recent Changes
- 002-user-profile-logout: Added JavaScript (ES2022) — React 18 + React Router v6 (`useNavigate`), Zustand (`authStore`), Lucide React (`LogOut` icon), Supabase client SDK v2 (`supabase.auth.signOut`)

- 001-store-core-system: Added JavaScript (ES2022) — React 18 + React 18, React Router v6, Zustand, Tailwind CSS v3,

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
