# Quickstart: Category Subcategory Support — End-to-End Validation

**Feature**: 003-category-subcategories
**Date**: 2026-03-28

## Prerequisites

- Supabase project running with schema from `001-store-core-system`
- Database migration applied: `parent_id` column added to `categories` table
- At least one manager account for testing
- `.env` file with valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- `npm run dev` started (http://localhost:5173)

---

## Scenario 1: Create Root Category

1. Go to `/categories` as **manager**
2. Click "Add Category"
3. Enter name: "Electronics", description: "Electronic devices and accessories"
4. Leave "Parent Category" as "No Parent (root category)"
5. Click "Save"
6. **Expected**: New category appears in the list at root level
7. **Pass criteria**: Category created successfully with no parent

---

## Scenario 2: Create Subcategory (First Level)

1. Go to `/categories` as **manager**
2. Click "Add Category"
3. Enter name: "Phones", description: "Mobile phones"
4. Select "Electronics" from "Parent Category" dropdown
5. Click "Save"
6. **Expected**: "Phones" appears indented under "Electronics" in the category tree
7. **Pass criteria**: Subcategory created with correct parent; visual hierarchy shows indentation

---

## Scenario 3: Create Multi-Level Nesting (Sub-subcategory)

1. Go to `/categories` as **manager**
2. Click "Add Category"
3. Enter name: "Smartphones", description: "Smart mobile devices"
4. Select "Phones" from "Parent Category" dropdown
5. Click "Save"
6. **Expected**: "Smartphones" appears indented under "Phones" (two levels deep)
7. **Pass criteria**: Multi-level hierarchy displays correctly with proper indentation

---

## Scenario 4: View Category Hierarchy Tree

1. Go to `/categories` as **manager** or **seller**
2. **Expected**: Category list shows tree structure:
   ```
   Electronics
     ├─ Phones
     │   └─ Smartphones
     └─ Accessories
   Clothing
     └─ Men's
   ```
3. **Expected**: Indentation clearly shows parent-child relationships
4. **Expected**: Chevron icons (if implemented) indicate expandable/collapsed states
5. **Pass criteria**: Hierarchy is visually clear at a glance

---

## Scenario 5: Assign Product to Subcategory

1. Go to `/products` → "Add Product"
2. Enter product details: name "iPhone 15", price, etc.
3. Select "Smartphones" from category dropdown
4. Save product
5. Go to `/categories` and verify product count
6. **Expected**: "Smartphones" shows 1 product; "Phones" shows 1 product (aggregated); "Electronics" shows 1 product (aggregated)
7. **Pass criteria**: Product assigned to subcategory; parent categories reflect aggregated counts

---

## Scenario 6: Browse Parent Category (Shows All Descendant Products)

1. Go to `/categories`
2. Click on "Electronics" (or navigate to products filtered by Electronics)
3. **Expected**: Products list shows all products from "Electronics", "Phones", "Smartphones", and any other subcategories
4. **Expected**: Products directly assigned to "Electronics" (if any) also appear
5. **Pass criteria**: Parent category view includes all descendant products (FR-004)

---

## Scenario 7: Edit Category — Change Parent

1. Go to `/categories` as **manager**
2. Click edit on "Smartphones"
3. Change parent from "Phones" to "Electronics" (making it a sibling of "Phones")
4. Click "Save"
5. **Expected**: "Smartphones" moves to same level as "Phones" (both direct children of "Electronics")
6. **Pass criteria**: Parent change reflected immediately in tree view

---

## Scenario 8: Edit Category — Prevent Circular Reference

1. Go to `/categories` as **manager**
2. Click edit on "Electronics"
3. Try to set "Smartphones" as parent (which is a descendant of "Electronics")
4. **Expected**: Error message: "Circular reference detected: a category cannot be its own descendant"
5. **Expected**: Save is prevented
6. **Pass criteria**: Circular reference blocked with clear error message (FR-005)

---

## Scenario 9: Delete Category with No Children

1. Go to `/categories` as **manager**
2. Create a test category "Test Cat" with no subcategories and no products
3. Click delete on "Test Cat"
4. Confirm deletion
5. **Expected**: Category deleted successfully
6. **Pass criteria**: Empty category removed without error

---

## Scenario 10: Delete Category with Children (Prevented)

1. Go to `/categories` as **manager**
2. Try to delete "Electronics" (which has "Phones" and "Accessories" as children)
3. Confirm deletion
4. **Expected**: Error message: "Cannot delete: this category has subcategories. Please remove or reassign them first."
5. **Expected**: Deletion is prevented
6. **Pass criteria**: Parent with children cannot be deleted (FR-009)

---

## Scenario 11: Delete Category with Products but No Children

1. Go to `/categories` as **manager**
2. Create test category "Test" with products assigned but no subcategories
3. Try to delete "Test"
4. **Expected**: Existing behavior — if products exist, deletion prevented by existing FK on `products.category_id`
5. **Expected**: Error message: "Cannot delete: products are assigned to this category."
6. **Pass criteria**: Existing product-assignment protection still works

---

## Scenario 12: Seller with manage_categories Permission

1. Log in as **seller** with `manage_categories` permission
2. Go to `/categories`
3. **Expected**: Can view full category hierarchy
4. **Expected**: Can create new categories and subcategories
5. **Expected**: Can edit existing categories (change name, description, parent)
6. **Expected**: Delete button is NOT visible (sellers cannot delete per constitution)
7. **Pass criteria**: Seller can manage but not delete (FR-009 + RBAC)

---

## Scenario 13: Seller without manage_categories Permission

1. Log in as **seller** without `manage_categories` permission
2. Go to `/categories`
3. **Expected**: Can view full category hierarchy
4. **Expected**: "Add Category" button is NOT visible
5. **Expected**: Edit and delete actions are NOT visible
6. **Pass criteria**: Read-only access for unauthorized sellers (RBAC)

---

## Scenario 14: Move Subcategory — Validate Descendants Excluded

1. Go to `/categories` as **manager**
2. Click edit on "Phones" (which has "Smartphones" as child)
3. Open "Parent Category" dropdown
4. **Expected**: "Phones" itself is disabled (cannot be own parent)
5. **Expected**: "Smartphones" is disabled (cannot make descendant an ancestor)
6. **Expected**: "Electronics" and other non-descendants are selectable
7. **Pass criteria**: Invalid parent options are disabled in UI

---

## Scenario 15: Deep Nesting (Stress Test)

1. Go to `/categories` as **manager**
2. Create: Level 1 → Level 2 → Level 3 → Level 4 → Level 5
3. **Expected**: All levels display with proper indentation
4. **Expected**: UI remains usable (no horizontal overflow, text remains readable)
5. **Expected**: Can assign products to deepest level
6. **Expected**: Browsing Level 1 shows products from all 5 levels
7. **Pass criteria**: System handles deep nesting gracefully (FR-008)

---

## Scenario 16: Category with Both Direct Products and Subcategories (FR-010)

1. Go to `/categories` as **manager**
2. Create category "Electronics" with no parent
3. Assign a product directly to "Electronics" (e.g., "Generic Gadget")
4. Create subcategory "Phones" under "Electronics"
5. Assign a product to "Phones" (e.g., "iPhone")
6. Browse "Electronics" category
7. **Expected**: Both "Generic Gadget" (direct) and "iPhone" (via subcategory) appear
8. **Pass criteria**: Parent can have both direct products and subcategories (FR-010)

---

## Scenario 17: Reorder via Parent Change

1. Go to `/categories` as **manager**
2. Have two sibling categories: "Phones" and "Accessories" (both under "Electronics")
3. Edit "Accessories", change parent to "Phones"
4. **Expected**: "Accessories" becomes child of "Phones"
5. **Pass criteria**: Hierarchy updates immediately

---

## Scenario 18: Long Category Names with Indentation

1. Create category with very long name: "Very Long Electronics Category Name That Should Truncate"
2. Create subcategory with long name under it
3. Create sub-subcategory with long name
4. **Expected**: All names display with proper truncation (`truncate` class)
5. **Expected**: No layout breakage, text overflow, or horizontal scroll
6. **Pass criteria**: Long names handled gracefully at all depths

---

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| SC-001: Create/assign subcategory time | <30 seconds | Time from "Add Category" click to successful save |
| SC-002: Visual hierarchy clarity | 100% distinction | Parent/child visually distinct via indentation |
| SC-003: Parent shows all descendant products | No additional clicks | Single view shows all products from subtree |
| SC-004: Invalid structure prevention | 100% blocked | Circular refs, orphaned children all prevented |

---

## Troubleshooting

**Issue**: Category tree not showing hierarchy
- **Check**: `parent_id` column exists in `categories` table?
- **Check**: Migration applied successfully?
- **Check**: Service layer fetching categories with `parent_id`?

**Issue**: Cannot create subcategory
- **Check**: User is manager or has `manage_categories` permission?
- **Check**: Parent category selected is not a descendant of itself?
- **Check**: Browser console for errors?

**Issue**: Delete not prevented for category with children
- **Check**: `ON DELETE RESTRICT` constraint applied?
- **Check**: Application catching and displaying FK error?

**Issue**: Products not showing in parent category view
- **Check**: Recursive query including descendant categories?
- **Check**: Service layer using `getDescendantIds()` pattern?
