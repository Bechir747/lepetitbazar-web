# Tasks: Category Subcategory Support

**Input**: Design documents from `/specs/003-category-subcategories/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Tests**: None required (Constitution Principle V — no testing for this project)

**Organization**: Tasks grouped by user story. Phase 1 (Schema Migration) and Phase 2 (Service Layer) are foundational prerequisites that block all user stories.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- File paths: `src/services/categories.js`, `src/features/categories/`

---

## Phase 1: Schema Migration (Blocking Prerequisites)

**Purpose**: Add `parent_id` column and circular reference trigger to `categories` table

**⚠️ CRITICAL**: This phase MUST complete before any UI work can begin

- [X] T001 Create SQL migration file `specs/003-category-subcategories/migrations/001-add-parent-id.sql` with:
  - `ALTER TABLE categories ADD COLUMN parent_id uuid REFERENCES categories(id) ON DELETE RESTRICT`
  - `CREATE INDEX idx_categories_parent_id ON categories(parent_id)`
  - Circular reference prevention trigger `check_category_cycle()`
- [X] T002 Run migration in Supabase SQL Editor and verify `parent_id` column exists
- [X] T003 Verify existing categories have `parent_id = NULL` (root level) via Supabase table editor

**Checkpoint**: Schema migration complete — categories table now supports hierarchy ✅

---

## Phase 2: Service Layer Extensions (Blocking Prerequisites)

**Purpose**: Extend `src/services/categories.js` with hierarchy-aware functions

**⚠️ CRITICAL**: This phase MUST complete before UI components can use hierarchy features

- [X] T004 [P] Add `getAllCategoriesWithHierarchy()` function in `src/services/categories.js` using recursive CTE to return nested tree structure with `depth` and `children` fields
- [X] T005 [P] Add `getDescendantCategoryIds(categoryId)` function in `src/services/categories.js` for fetching all descendant IDs (used for product queries)
- [X] T006 [P] Add `validateCategoryMove(categoryId, newParentId)` function in `src/services/categories.js` to prevent circular references before API call
- [X] T007 Update `createCategory(data)` in `src/services/categories.js` to accept optional `parent_id` field
- [X] T008 Update `updateCategory(id, data)` in `src/services/categories.js` to handle `parent_id` changes with circular reference validation
- [X] T009 Update `deleteCategory(id)` in `src/services/categories.js` to catch FK RESTRICT errors and show user-friendly message: "Cannot delete: this category has subcategories. Please remove or reassign them first."

**Checkpoint**: Service layer ready — all hierarchy operations available ✅

---

## Phase 3: User Story 1 — View Products by Subcategory (Priority: P1) 🎯 MVP

**Goal**: Enable creating subcategories and assigning products to them

**Independent Test**: Create parent "Electronics", add subcategories "Accessories" and "Phones", assign products to each, verify products are correctly grouped when browsing

### Implementation for User Story 1

- [X] T010 [P] [US1] Update `CategoryForm.jsx` to add "Parent Category" dropdown selector that:
  - Shows all categories as a tree (using `getAllCategoriesWithHierarchy()`)
  - Displays "No Parent (root category)" as first option
  - Indents subcategories visually in dropdown
  - Stores selected value as `parent_id` (or `null` for root)
- [X] T011 [P] [US1] Add logic in `CategoryForm.jsx` to exclude current category and its descendants from selectable parent options (prevents circular references)
- [X] T012 [US1] Update `handleSaved()` in `CategoriesPage.jsx` to handle hierarchical category updates in local state
- [ ] T013 [US1] Verify product assignment works: go to `/products`, create product, select subcategory from dropdown, save and verify product is linked

**Checkpoint**: Can create subcategories and assign products ✅

---

## Phase 4: User Story 2 — Navigate Category Hierarchy (Priority: P2)

**Goal**: Display category tree with visual hierarchy in the categories list

**Independent Test**: View `/categories` and verify subcategories are indented under parents with clear visual distinction

### Implementation for User Story 2

- [ ] T014 [P] [US2] Create new recursive component `src/features/categories/CategoryTreeItem.jsx` that:
  - Accepts a category object with `children` array
  - Renders category row with indentation based on depth (`pl-{4*depth}`)
  - Recursively renders child `CategoryTreeItem` components
  - Uses `ChevronRight`/`ChevronDown` icons for expand/collapse state
- [ ] T015 [P] [US2] Add expand/collapse state management in `CategoryTreeItem.jsx` using `useState` for `expandedIds` array
- [ ] T016 [US2] Update `CategoriesPage.jsx` to:
  - Call `getAllCategoriesWithHierarchy()` instead of `getAllCategories()`
  - Build tree structure from flat list with `parent_id` relationships
  - Render root categories using `CategoryTreeItem` components
- [ ] T017 [US2] Add visual indentation styling in `CategoryTreeItem.jsx`:
  - Depth 0: no indent
  - Depth 1: `pl-4`
  - Depth 2: `pl-8`
  - Depth 3+: `pl-12` (cap at 4-5 levels max)
- [ ] T018 [US2] Add chevron icons in `CategoryTreeItem.jsx`:
  - Import `ChevronRight`, `ChevronDown` from `lucide-react`
  - Show `ChevronRight` when collapsed (has children)
  - Show `ChevronDown` when expanded
  - No chevron if leaf category (no children)
- [ ] T019 [US2] Implement product count aggregation in `CategoriesPage.jsx`:
  - Each category shows count of direct products + all descendant products
  - Use `getDescendantCategoryIds()` to fetch all descendants for count

**Checkpoint**: Category tree displays with clear visual hierarchy ✅

---

## Phase 5: User Story 3 — Manage Subcategory Structure (Priority: P3)

**Goal**: Edit, reorder (via parent change), and delete subcategories with proper validation

**Independent Test**: Edit subcategory name, change parent to reorder, attempt delete with children (should fail)

### Implementation for User Story 3

- [ ] T020 [P] [US3] Update `CategoryForm.jsx` to load existing category's parent when editing (pre-populate "Parent Category" dropdown)
- [ ] T021 [P] [US3] Add disabled state in `CategoryForm.jsx` parent dropdown for:
  - Current category itself (cannot be own parent)
  - All descendants of current category (prevents circular references)
  - Show disabled items with `text-gray-400 cursor-not-allowed` styling
- [ ] T022 [US3] Add circular reference error handling in `CategoriesPage.jsx`:
  - Catch error from `validateCategoryMove()` or DB trigger
  - Show notification: "Circular reference detected: a category cannot be its own descendant"
  - Prevent save operation
- [ ] T023 [US3] Verify delete prevention in `handleDelete()` in `CategoriesPage.jsx`:
  - Try to delete category with children
  - Catch FK RESTRICT error
  - Show user-friendly message from T009
- [ ] T024 [US3] Add breadcrumb navigation (optional polish) in `CategoriesPage.jsx` or separate component:
  - When viewing/editing a subcategory, show path: "Electronics > Phones > Smartphones"
  - Use `getAncestors()` query pattern from data-model.md

**Checkpoint**: Full CRUD operations on hierarchical categories ✅

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Edge cases, validation, and production readiness

- [ ] T025 [P] Verify long category names truncate gracefully at all depths (375px–1920px viewports) — add `truncate` class to category name cells
- [ ] T026 [P] Verify deep nesting (5+ levels) displays correctly without horizontal overflow
- [ ] T027 [P] Test FR-010: Create category with both direct products and subcategories, verify both appear when browsing parent
- [ ] T028 [P] Test seller permissions:
  - Seller with `manage_categories`: can create/edit subcategories, cannot delete
  - Seller without `manage_categories`: read-only access
- [ ] T029 [P] Run quickstart.md scenarios 1–18 and verify all pass
- [ ] T030 [P] Run `npm run build` — verify zero errors
- [ ] T031 [P] Add loading state in `CategoriesPage.jsx` while fetching hierarchy (show `LoadingSpinner`)
- [ ] T032 [P] Add empty state in `CategoriesPage.jsx` when no categories exist (show `EmptyState` component)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Schema Migration)**: No dependencies — starts immediately
- **Phase 2 (Service Layer)**: Depends on Phase 1 — MUST complete before UI work
- **Phase 3 (US1)**: Depends on Phase 2 — can create subcategories
- **Phase 4 (US2)**: Depends on Phase 2 — can display hierarchy
- **Phase 5 (US3)**: Depends on Phase 2 — can manage structure
- **Phase 6 (Polish)**: Depends on Phases 3–5 completion

### User Story Dependencies

- **US1 (P1)**: Depends on Phase 2 (service layer) — independently testable
- **US2 (P2)**: Depends on Phase 2 (service layer) — independently testable
- **US3 (P3)**: Depends on Phase 2 (service layer) — independently testable

### Within Each User Story

- Models/service functions before UI components
- Core implementation before edge cases
- Story complete before moving to next priority

### Parallel Opportunities

**Phase 1 (Schema)**: Sequential only (T001 → T002 → T003)

**Phase 2 (Service Layer)**:
```bash
# T004, T005, T006 can run in parallel (different functions):
Task: "Add getAllCategoriesWithHierarchy() function"
Task: "Add getDescendantCategoryIds() function"
Task: "Add validateCategoryMove() function"
```

**Phase 3 (US1)**:
```bash
# T010, T011 can run in parallel (same file, different concerns):
Task: "Add Parent Category dropdown"
Task: "Exclude descendants from selectable options"
```

**Phase 4 (US2)**:
```bash
# T014, T015 can run in parallel (same component):
Task: "Create CategoryTreeItem component"
Task: "Add expand/collapse state"
```

**Phase 6 (Polish)**:
```bash
# T025, T026, T027, T028 can all run in parallel (independent validations):
Task: "Verify long name truncation"
Task: "Verify deep nesting"
Task: "Test FR-010"
Task: "Test seller permissions"
```

---

## Parallel Example: Service Layer (Phase 2)

```bash
# Launch T004, T005, T006 together (different functions, no dependencies):
Task A: T004 — getAllCategoriesWithHierarchy() with recursive CTE
Task B: T005 — getDescendantCategoryIds() for product queries
Task C: T006 — validateCategoryMove() for circular reference prevention
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Schema Migration
2. Complete Phase 2: Service Layer (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Can create subcategories and assign products ✅
5. Ship if MVP is sufficient

### Incremental Delivery

1. Phases 1–2 → Foundation ready (schema + services)
2. Phase 3 (US1) → Create subcategories + assign products → MVP!
3. Phase 4 (US2) → Visual hierarchy tree → Better UX
4. Phase 5 (US3) → Full CRUD management → Production ready
5. Phase 6 → Polish → Edge cases covered

### Single Developer Flow

1. T001–T003: Run migration (15 min)
2. T004–T009: Service layer (1–2 hours)
3. T010–T013: US1 — parent selector (1 hour)
4. **Checkpoint**: Test subcategory creation
5. T014–T019: US2 — tree display (2–3 hours)
6. **Checkpoint**: Test hierarchy visualization
7. T020–T024: US3 — management (1–2 hours)
8. T025–T032: Polish (1 hour)

---

## Notes

- [P] tasks = different files/functions, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Phase 2 (Service Layer) is the critical path — blocks all UI work
- Commit after each task or logical group
- Stop at checkpoints to validate independently
- Avoid: modifying same file simultaneously (T010/T011 both touch `CategoryForm.jsx` — coordinate)
