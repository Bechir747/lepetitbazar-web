<!--
  SYNC IMPACT REPORT
  ==================
  Version change:       [template] → 1.0.0 (initial ratification)

  Principles defined (5):
    I.   Supabase-First Architecture
    II.  Role-Based Access Control (RBAC)
    III. Component & Service Discipline
    IV.  Design System Compliance
    V.   Simplicity & Shippability

  Additional sections added:
    - Technology Stack
    - Development Workflow & Commit Strategy
    - Constraints & Non-Negotiables
    - Governance

  Templates — propagation status:
    ✅ .specify/templates/plan-template.md
         Constitution Check gate is generic and compatible with all 5 principles.
         Tech Context fields align with confirmed stack (React, Supabase, Tailwind).
    ✅ .specify/templates/spec-template.md
         User story + acceptance-scenario structure compatible.
         No mandatory new sections required — existing format sufficient.
    ✅ .specify/templates/tasks-template.md
         No testing tasks required (Principle V: no test coverage mandate).
         RLS + permission tasks should be included in Phase 2 (Foundational) per RBAC principle.
    ✅ .claude/commands/speckit.constitution.md
         No agent-specific references conflict with updated principles.

  Deferred TODOs:
    None — all fields resolved from user input.
-->

# lepetitbazar Constitution

## Core Principles

### I. Supabase-First Architecture

The application MUST use Supabase as the sole backend. No custom REST API layer,
custom auth server, or self-managed database MUST be introduced unless Supabase
demonstrably cannot satisfy a requirement.

- The Supabase client SDK MUST be used directly from the frontend.
- All database interactions MUST be isolated in dedicated service files under
  `src/services/` (e.g., `src/services/products.js`). Direct Supabase queries
  inside React components are prohibited.
- Supabase environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
  MUST be loaded from `.env` files and MUST NOT be hardcoded anywhere in source.
- Supabase Auth MUST be used for all authentication flows — no custom token logic.

**Rationale**: Constraining to Supabase eliminates an entire infrastructure layer,
keeping the project lean and deployable without DevOps overhead.

### II. Role-Based Access Control (RBAC) — NON-NEGOTIABLE

Access control MUST be enforced at two layers simultaneously — never on the
frontend alone.

**Database layer (authoritative)**:
- Supabase Row-Level Security (RLS) policies MUST enforce all data isolation and
  permission checks at the PostgreSQL level.
- Every table MUST have RLS enabled. No table MUST be accessible without an
  explicit policy.

**Application layer (UX enforcement)**:
- Roles MUST be stored in Supabase user metadata as `role: "manager" | "seller"`.
- Per-seller optional permissions MUST be stored as a JSON array in Supabase user
  metadata: `permissions: ["manage_products", "manage_categories", "view_all_orders"]`.
- A reusable `usePermission(permission)` hook MUST be used throughout the app to
  check access — ad-hoc inline role checks are prohibited.
- React Router route guards MUST redirect unauthorized users before rendering any
  protected page.
- The sidebar MUST dynamically render menu items based on the authenticated user's
  role and permissions.
- Sellers MUST NEVER be able to delete any resource, regardless of granted
  permissions. Delete actions MUST be restricted to the Manager role.
- Permission changes made by the Manager MUST take effect immediately (no re-login
  required for the affected seller).

**Role matrix**:

| Capability                          | Manager | Seller (default) | Seller (unlocked) |
|-------------------------------------|---------|-----------------|-------------------|
| Dashboard & analytics               | ✅      | ❌              | ❌                |
| Product management (create/edit)    | ✅      | ❌              | ✅ (manage_products) |
| Product delete                      | ✅      | ❌              | ❌                |
| Category management (create/edit)   | ✅      | ❌              | ✅ (manage_categories) |
| Category delete                     | ✅      | ❌              | ❌                |
| Suppliers & purchase orders         | ✅      | ❌              | ❌                |
| Cart & order management             | ✅      | ❌              | ❌                |
| View all orders                     | ✅      | ❌              | ✅ (view_all_orders) |
| Seller management                   | ✅      | ❌              | ❌                |
| My Sales (own history)              | ✅      | ✅              | ✅                |
| Daily Income summary                | ✅      | ✅              | ✅                |
| Daily Journal                       | ✅      | ✅              | ✅                |

**Rationale**: Dual-layer enforcement prevents privilege escalation via client
manipulation. Frontend-only guards are insufficient for a multi-user store system.

### III. Component & Service Discipline

The React codebase MUST follow these structural rules without exception:

- **Functional components and hooks only.** Class components are prohibited.
- **Feature-based folder structure**: each feature MUST have its own folder under
  `src/features/` (e.g., `src/features/products/`, `src/features/sellers/`).
- **Single-responsibility components**: each component MUST do one thing. Large
  components MUST be broken into smaller sub-components.
- **State management**: React Context or Zustand MUST be used for global/shared
  state. Redux is prohibited.
- **Loading and error states**: every component that performs async operations
  MUST handle and display both loading and error states. Silent failures are
  prohibited.
- **No dead code**: commented-out blocks and unused variables MUST NOT appear in
  merged code.
- **Formatting**: Prettier defaults MUST be applied. CI or pre-commit tooling
  SHOULD enforce this.

**Rationale**: Consistent structure makes the codebase navigable for any contributor
and prevents the "smart component" anti-pattern that makes Supabase calls
impossible to audit.

### IV. Design System Compliance — NON-NEGOTIABLE

All UI MUST conform to the lepetitbazar design system. Deviations require an
explicit constitution amendment.

**Color palette**:
- Primary: `#732635` (deep burgundy) — used for CTAs, active nav, key actions.
- Background light: `#f8f6f6` — main app background.
- Background dark: `#1e1416` — sidebar background.
- All hover states, borders, badges, and alert colors MUST be derived consistently
  from this palette. No arbitrary color values are permitted.

**Layout**:
- Fixed dark sidebar (`#1e1416`) + light main content area (`#f8f6f6`) for all
  authenticated views.
- Active sidebar item MUST use `#732635` as the visual indicator.
- Tables are the primary data display pattern — clean, bordered, sortable.
- KPI cards MUST appear at the top of dashboard-style pages.

**Component style rules**:
- Buttons: solid primary for main actions, outlined for secondary, text-only for
  destructive actions.
- Corner radius: `rounded-md` only. No pill-shaped buttons.
- No CSS gradients. No shadows heavier than `shadow-sm`.
- Transitions: subtle only (`transition-colors`, `duration-150`). No heavy
  animations or motion libraries.
- Typography: clean sans-serif, high contrast. No decorative fonts.
- Spacing: generous padding inside cards; tight row density in data tables.
- Mobile-responsive layout MUST be implemented for all pages.

**Icons**: Lucide React MUST be used as the sole icon library.

**Rationale**: The product targets store owners and workers who need a professional,
ERP-grade interface (reference: Shopify Admin, Odoo). Consistent visual language
builds operator trust and reduces cognitive load.

### V. Simplicity & Shippability

Complexity MUST be justified. The default choice is always the simpler one.

- No unnecessary npm dependencies. Native browser APIs and Supabase built-ins MUST
  be preferred over third-party packages.
- No custom backend, middleware, or proxy layer unless Supabase cannot fulfil the
  requirement.
- No testing infrastructure required (no unit tests, no E2E tests). Focus MUST be
  on working, shippable features.
- One commit per completed feature or task. Commit messages MUST be in English and
  descriptive (e.g., `feat: add product creation form with RLS policy`).
- New abstractions MUST NOT be introduced until the same pattern appears in 3+
  places.
- Speculative features and over-engineering are prohibited.

**Rationale**: lepetitbazar is a pragmatic store tool, not a platform product.
Shipping working features to real users takes priority over architectural elegance.

## Technology Stack

The following stack is non-negotiable. Changes require a constitution amendment.

| Layer         | Technology                          |
|---------------|-------------------------------------|
| Frontend      | React (functional components + hooks) |
| Styling       | Tailwind CSS with custom theme      |
| Icons         | Lucide React                        |
| State         | React Context or Zustand            |
| Router        | React Router                        |
| Backend / DB  | Supabase (PostgreSQL)               |
| Auth          | Supabase Auth                       |
| API           | Supabase client SDK (frontend-direct) |
| Deployment    | TODO(DEPLOYMENT_TARGET): Not yet decided |

## Development Workflow & Commit Strategy

Feature development MUST follow this sequence:

1. **Specify** (`/speckit.specify`): Write prioritized user stories with acceptance
   scenarios before any technical design.
2. **Clarify** (`/speckit.clarify`): Resolve open questions before planning.
3. **Plan** (`/speckit.plan`): Design technical approach; pass the Constitution
   Check gate (verify RBAC dual-layer, service isolation, design system).
4. **Tasks** (`/speckit.tasks`): Generate dependency-ordered tasks per user story.
   Phase 2 (Foundational) MUST include RLS policy setup and permission hook wiring
   before any feature work begins.
5. **Implement** (`/speckit.implement`): Execute tasks; commit after each completed
   task or logical group.
6. **Analyze** (`/speckit.analyze`): Run cross-artifact consistency check before
   closing a feature.

Branch naming: `###-short-feature-name` (sequential, e.g., `001-product-management`).

Pull requests MUST:
- Reference the spec document.
- Confirm RLS policies are in place for any new or modified tables.
- Confirm the `usePermission` hook is used wherever role/permission checks appear.

## Constraints & Non-Negotiables

These constraints MUST NOT be violated under any circumstances:

1. Role-based access MUST always be enforced by Supabase RLS — never frontend-only.
2. Sellers MUST NEVER be able to delete any resource.
3. Supabase keys MUST NEVER be hardcoded in source code.
4. The defined color palette MUST NEVER be deviated from.
5. Supabase queries MUST NEVER appear inline inside React components.
6. Class-based React components MUST NEVER be introduced.
7. Redux MUST NEVER be added as a dependency.

## Governance

This constitution is the authoritative reference for all development decisions on
lepetitbazar. It supersedes informal conventions, README notes, and ad-hoc choices.

**Amendment procedure**:

1. Open a pull request editing this file only.
2. State: what changes, why it's needed, and what (if any) in-flight feature work
   is affected.
3. Bump the version per the versioning policy below.
4. Amendment takes effect upon merge to the main branch.

**Versioning policy**:
- MAJOR: Removal or backward-incompatible redefinition of a core principle or
  non-negotiable constraint.
- MINOR: New principle, section, or constraint added; material expansion of
  existing guidance.
- PATCH: Clarifications, wording corrections, typo fixes, non-semantic refinements.

**Compliance**: Before closing any feature, run `/speckit.analyze` to verify
spec, plan, and tasks remain consistent with this constitution.

**Version**: 1.0.0 | **Ratified**: 2026-03-28 | **Last Amended**: 2026-03-28
