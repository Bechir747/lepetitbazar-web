# Implementation Plan: Category Subcategory Support

**Branch**: `003-category-subcategories` | **Date**: 2026-03-28 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/003-category-subcategories/spec.md`

## Summary

Enable hierarchical category organization with unlimited nesting depth (parent → subcategory → sub-subcategory → ...). Products can belong to any category level, and parent categories can have both direct products and subcategories. Navigation displays the hierarchy visually, and browsing a parent shows all descendant products. Deletion prevented if children exist.

## Technical Context

**Language/Version**: JavaScript (ES2022) — React 18
**Primary Dependencies**: React Router v6, Zustand (authStore), Lucide React (icons), Supabase client SDK v2
**Storage**: Supabase PostgreSQL — `categories` table extended with `parent_id` column for hierarchy
**Testing**: None required (Constitution Principle V)
**Target Platform**: Web SPA — desktop (≥1024px) and mobile (375px–1023px)
**Project Type**: React SPA feature addition
**Performance Goals**: Category navigation renders within 1 second; hierarchy queries complete in <500ms for typical catalog sizes (<1000 categories)
**Constraints**: No new npm dependencies; Tailwind custom tokens only; Lucide React icons only; backward-compatible with existing product-category assignments
**Scale/Scope**: Supports unlimited nesting depth but UI should handle typical cases (2-4 levels); existing single-level categories remain functional

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Supabase-First Architecture | ✅ PASS | Hierarchy stored in `categories` table via `parent_id` FK; service functions in `src/services/categories.js` handle recursive queries |
| II. Role-Based Access Control (RBAC) | ✅ PASS | Category management (create/edit/delete) remains manager-only; sellers with `manage_categories` permission can create/edit but NOT delete (FR-009 enforcement) |
| III. Component & Service Discipline | ✅ PASS | Recursive category fetching in service layer; functional components with hooks; loading/error states in UI |
| IV. Design System Compliance | ✅ PASS | Hierarchy shown via indentation using existing Tailwind spacing; no new colors; Lucide React icons (chevron for expand/collapse if needed) |
| V. Simplicity & Shippability | ✅ PASS | No new dependencies; schema migration only; no over-engineering — recursive CTE for queries if needed, or simple parent_id lookups |

**Gate result**: ✅ All gates pass — implementation may proceed.

## Project Structure

### Documentation (this feature)

```text
specs/003-category-subcategories/
├── plan.md          ✅ This file
├── research.md      ✅ Phase 0 output
├── data-model.md    ✅ Phase 1 output
├── quickstart.md    ✅ Phase 1 output
└── contracts/       (N/A — no external API contracts; internal Supabase RPC only)
```

### Source Code — Files Changed

```text
src/
├── services/
│   └── categories.js       ← Extended with hierarchy support (parent_id, recursive queries)
├── features/
│   └── categories/
│       ├── CategoriesPage.jsx  ← Updated to show hierarchy tree
│       └── CategoryForm.jsx    ← Add parent category selector
└── lib/
    └── supabase.js         (no change — existing config)
```

**Structure Decision**: Single project structure (no monorepo). Feature-based organization already in place.

## Complexity Tracking

No constitution violations. No complexity justification required.
