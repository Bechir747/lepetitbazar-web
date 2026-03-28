# Tasks: User Profile & Logout in Sidebar

**Input**: Design documents from `/specs/002-user-profile-logout/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Tests**: None required (Constitution Principle V — no testing for this project)

**Organization**: Tasks grouped by user story. No setup or foundational phases needed — this feature modifies two existing files with no new infrastructure.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)

---

## Phase 1: User Story 1 — View Account Identity in Sidebar (Priority: P1) 🎯 MVP

**Goal**: Display the logged-in user's full name and email in a footer strip at the bottom of the sidebar, visible on all pages for both managers and sellers.

**Independent Test**: Log in as any user and verify name and email appear in the sidebar footer without any additional navigation.

### Implementation for User Story 1

- [X] T001 [US1] Add `useAuth()` call and read `user.full_name` + `user.email` in `src/components/layout/Sidebar.jsx`
- [X] T002 [US1] Add profile footer section after `</nav>` in `src/components/layout/Sidebar.jsx` with `border-t border-white/10`, name (`text-sm text-white truncate`), and conditional email (`text-xs text-gray-400 truncate`)

**Checkpoint**: Log in → sidebar footer shows name and email on all pages ✅

---

## Phase 2: User Story 2 — Sign Out (Priority: P2)

**Goal**: Allow any authenticated user to sign out from the sidebar (desktop) or the mobile top bar (mobile < 1024px), terminating the session and redirecting to `/login` with `replace: true` to prevent back-navigation.

**Independent Test**: Log in, click "Sign out" from sidebar (desktop) and tap "Sign out" from mobile top bar (mobile), verify redirect to `/login` and that browser back button stays on `/login`.

### Implementation for User Story 2

- [X] T003 [US2] Import `useNavigate` from `react-router-dom`, `LogOut` from `lucide-react`, and `signOut` from `../../services/auth` in `src/components/layout/Sidebar.jsx`
- [X] T004 [US2] Add `handleSignOut` function and "Sign out" button with `LogOut` icon inside the profile footer in `src/components/layout/Sidebar.jsx`
- [X] T005 [P] [US2] Import `useNavigate`, `LogOut`, and `signOut` in `src/components/layout/Layout.jsx`
- [X] T006 [P] [US2] Add `handleSignOut` function and `LogOut` icon button in the mobile top bar in `src/components/layout/Layout.jsx` (visible only on `< lg` viewports)

**Checkpoint**: Desktop sign-out via sidebar ✅ | Mobile sign-out via top bar ✅ | Back button stays on `/login` ✅

---

## Phase 3: Polish & Cross-Cutting Concerns

- [X] T007 Verify truncation of long names/emails at 375px–1920px viewports (SC-004) per quickstart.md Scenario 5
- [X] T008 Verify empty email edge case — only name shown, no empty line (quickstart.md Scenario 6)
- [X] T009 Run `npm run build` — zero errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (US1)**: No dependencies — starts immediately (modifies `Sidebar.jsx` only)
- **Phase 2 (US2)**: No hard dependency on Phase 1, but T003/T004 extend the same `Sidebar.jsx` changes from T001/T002
- **Phase 3 (Polish)**: Depends on Phase 1 + Phase 2 completion

### Parallel Opportunities

- T005 and T006 (`Layout.jsx` changes) are independent of T001–T004 (`Sidebar.jsx` changes) and can run in parallel

---

## Parallel Example: User Story 2

```bash
# T003/T004 (Sidebar.jsx) and T005/T006 (Layout.jsx) touch different files:
Task A: T003 + T004 — Sidebar.jsx sign-out handler + button
Task B: T005 + T006 — Layout.jsx mobile top bar sign-out icon
```

---

## Implementation Strategy

### MVP (User Story 1 Only)

1. Complete Phase 1: User Story 1 (T001, T002)
2. **STOP and VALIDATE**: Sidebar shows name + email for both roles
3. Ship if identity visibility is sufficient

### Full Implementation

1. Phase 1 → Phase 2 → Phase 3
2. All 9 tasks complete; validate against all 6 quickstart.md scenarios

---

## Notes

- No new files, no new npm dependencies, no schema changes
- `signOut()` already implemented in `src/services/auth.js` — reused as-is
- `navigate('/login', { replace: true })` prevents back-navigation (FR-006, SC-003)
- `user.email` populated by `handle_new_user` trigger from `auth.users.email` (F1 remediation in 001)
- Empty email handled with conditional render: `{user?.email && <p>...</p>}` (quickstart Scenario 6)
