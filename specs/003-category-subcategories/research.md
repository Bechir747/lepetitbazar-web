# Research: Category Subcategory Support

**Feature**: 003-category-subcategories
**Date**: 2026-03-28
**Status**: Complete — All technical decisions resolved

## Summary

All technical decisions for hierarchical categories are resolved using existing Supabase patterns and React best practices. No external research required.

---

## Decision 1: Database Schema for Hierarchy

**Decision**: Add `parent_id` column to `categories` table as a self-referencing foreign key.

**Rationale**: Adjacency list model is the simplest approach for hierarchical data in PostgreSQL. It's well-understood, easy to query for typical depths (2-4 levels), and requires minimal schema changes. Alternative models (nested sets, materialized paths, closure tables) add unnecessary complexity for this use case.

**Schema change**:
```sql
ALTER TABLE public.categories 
  ADD COLUMN parent_id uuid REFERENCES public.categories(id) ON DELETE RESTRICT;
CREATE INDEX idx_categories_parent_id ON public.categories(parent_id);
```

**Alternatives considered**:
- **Materialized Path**: Store full path (e.g., `/1/5/23/`). Better for deep trees but adds complexity to maintain path integrity. Rejected — over-engineering for typical 2-4 level catalogs.
- **Nested Sets**: Excellent for read-heavy trees but complex to maintain on inserts/deletes. Rejected — violates Principle V (simplicity).
- **Closure Table**: Separate table storing all ancestor-descendant pairs. Best for arbitrary-depth queries but adds join complexity. Rejected — adjacency list sufficient for expected scale.

---

## Decision 2: Recursive Category Fetching

**Decision**: Use recursive Common Table Expressions (CTEs) in PostgreSQL for fetching full category trees when needed, with simple parent_id queries for shallow operations.

**Rationale**: PostgreSQL supports recursive CTEs natively via the `WITH RECURSIVE` syntax. This allows fetching entire subtrees in a single query. For typical operations (showing immediate children), simple `WHERE parent_id = ?` queries are more efficient.

**Query pattern for full tree**:
```sql
WITH RECURSIVE category_tree AS (
  -- Base case: root categories (no parent)
  SELECT id, name, description, parent_id, created_at, 0 as depth
  FROM categories WHERE parent_id IS NULL
  
  UNION ALL
  
  -- Recursive case: children
  SELECT c.id, c.name, c.description, c.parent_id, c.created_at, ct.depth + 1
  FROM categories c
  INNER JOIN category_tree ct ON c.parent_id = ct.id
)
SELECT * FROM category_tree ORDER BY depth, name;
```

**Alternatives considered**:
- **Multiple round-trip queries**: Fetch all categories and build tree in JavaScript. Rejected — inefficient for large catalogs; violates Principle I (Supabase-first).
- **Supabase RPC function**: Create PostgreSQL function to return tree as JSON. Viable but adds maintenance overhead. Rejected — recursive CTE is standard SQL, easier to audit.

---

## Decision 3: UI Hierarchy Display

**Decision**: Use indentation with `padding-left` scaled by depth level (e.g., `pl-4` per level) and optional chevron icons for expand/collapse interaction.

**Rationale**: Indentation is the standard pattern for hierarchical lists (file explorers, category trees). Tailwind's spacing scale (`pl-4`, `pl-8`, `pl-12`, etc.) provides consistent visual hierarchy. Chevron icons (`ChevronRight`, `ChevronDown` from Lucide React) indicate expandable/collapsed states.

**Visual pattern**:
```
Electronics
  ├─ Phones
  │   ├─ Smartphones
  │   └─ Feature Phones
  ├─ Accessories
  │   ├─ Cases
  │   └─ Chargers
  └─ Laptops
```

**Implementation approach**:
- Recursive `CategoryTreeItem` component that renders children
- State managed via `useState` for expanded/collapsed nodes
- Max visual depth capped at 4-5 levels to prevent excessive indentation

**Alternatives considered**:
- **Tree view library**: `react-treebeard` or similar. Rejected — adds dependency; simple tree is easy to implement.
- **Flat list with breadcrumbs**: Show only current level with breadcrumb navigation. Rejected — loses at-a-glance hierarchy visibility required by FR-002.

---

## Decision 4: Product Assignment to Any Level

**Decision**: Products keep existing `category_id` FK — no change needed. Products can be assigned to any category (root, subcategory, or deeper).

**Rationale**: The existing `products.category_id` FK already supports assignment to any category. When browsing a parent category, recursive queries fetch all descendant categories' products (FR-004).

**Query for parent category products**:
```sql
WITH RECURSIVE descendant_categories AS (
  SELECT id FROM categories WHERE parent_id = $parent_id
  UNION ALL
  SELECT c.id FROM categories c
  INNER JOIN descendant_categories dc ON c.parent_id = dc.id
)
SELECT p.* FROM products p
WHERE p.category_id = $parent_id 
   OR p.category_id IN (SELECT id FROM descendant_categories);
```

**Alternatives considered**:
- **Force products to leaf categories only**: Require products assigned only to categories with no children. Rejected — violates FR-010 (parent can have direct products).
- **Duplicate products across subcategories**: Auto-assign parent's products to all children. Rejected — creates data inconsistency, violates single source of truth.

---

## Decision 5: Deletion Prevention with Children

**Decision**: Use `ON DELETE RESTRICT` FK constraint on `parent_id` to prevent deletion of categories with children. Application layer provides user-friendly error message.

**Rationale**: Database-level constraint is the authoritative enforcement (Constitution Principle II pattern). Supabase will throw an FK violation error if attempting to delete a parent with children. Application catches this and shows: "Cannot delete: this category has subcategories. Please remove or reassign them first."

**Alternatives considered**:
- **Cascade delete**: Delete all descendants automatically. Rejected — too dangerous; violates FR-009.
- **Reassign orphans**: Auto-move children to grandparent or root. Rejected — requires user input on target; better to prevent and guide.
- **Application-layer check only**: Query for children before delete. Rejected — race condition possible; DB constraint is authoritative.

---

## Decision 6: Circular Reference Prevention

**Decision**: Application-layer validation before update + database trigger for safety net.

**Rationale**: Before setting `parent_id`, verify the target parent is not a descendant of the category being updated. Database trigger provides final enforcement.

**Validation logic**:
```javascript
async function validateCategoryMove(categoryId, newParentId) {
  if (!newParentId) return true; // Moving to root is always safe
  
  const descendants = await getDescendantIds(categoryId); // recursive CTE
  if (descendants.includes(newParentId)) {
    throw new Error('Cannot move: would create circular reference');
  }
  return true;
}
```

**Database trigger** (optional safety net):
```sql
CREATE OR REPLACE FUNCTION check_category_cycle()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if NEW.parent_id is a descendant of NEW.id
  IF NEW.parent_id IS NOT NULL AND 
     EXISTS (
       WITH RECURSIVE descendants AS (
         SELECT id FROM categories WHERE parent_id = NEW.id
         UNION ALL
         SELECT c.id FROM categories c
         INNER JOIN descendants d ON c.parent_id = d.id
       )
       SELECT 1 FROM descendants WHERE id = NEW.parent_id
     ) THEN
    RAISE EXCEPTION 'Circular reference detected';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER prevent_category_cycle
  BEFORE INSERT OR UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION check_category_cycle();
```

**Alternatives considered**:
- **DB constraint only**: Use exclusion constraint. Rejected — PostgreSQL doesn't support transitive closure constraints natively.
- **Application check only**: Rely on app logic. Rejected — trigger provides safety net against bugs or direct DB manipulation.

---

## Decision 7: Category Form — Parent Selection

**Decision**: Add dropdown/combobox in `CategoryForm` showing existing categories as a tree, excluding the current category and its descendants (to prevent cycles).

**Rationale**: Users need to see hierarchy when selecting a parent. Disabled options prevent invalid selections.

**UI pattern**:
```
Parent Category: [ Select a parent (optional) ▼ ]
  
  ┌─ No Parent (root category)
  ├─ Electronics
  │   ├─ Phones
  │   └─ Accessories
  └─ Clothing
      └─ Men's
```

**Implementation**:
- Fetch all categories as flat list with `parent_id`
- Build tree structure in component
- Filter out current category + descendants from selectable options
- Show disabled (grayed out) for non-selectable items

---

## Decision 8: Performance Optimization

**Decision**: Fetch all categories on mount, build tree in-memory. Defer recursive product queries until user navigates to specific category.

**Rationale**: Typical catalog has <1000 categories — fetching all at once is acceptable (<100KB payload). Product queries deferred until needed.

**State structure**:
```javascript
const [categories, setCategories] = useState([]); // flat list with parent_id
const [expandedIds, setExpandedIds] = useState([]); // UI state for tree
```

**Alternatives considered**:
- **Lazy-load children on expand**: Fetch subcategories when parent expanded. Rejected — adds complexity; all-at-once is simpler for expected scale.
- **Virtual scrolling for large trees**: `react-window` for 1000+ items. Rejected — premature optimization; add if performance issues arise.

---

## Best Practices Summary

### Database
- Use adjacency list with `parent_id` FK
- Index on `parent_id` for efficient child lookups
- Recursive CTEs for tree operations
- `ON DELETE RESTRICT` for child protection

### Service Layer
- `getAllCategoriesWithTree()` — returns nested structure
- `getDescendantIds(categoryId)` — for product queries
- `validateCategoryMove(categoryId, newParentId)` — cycle prevention
- Maintain backward compatibility: existing functions still work

### UI Layer
- Recursive `CategoryTreeItem` component
- Indentation via `pl-{4*depth}` Tailwind classes
- Chevron icons for expand/collapse states
- Max visual depth: 4-5 levels (cap indentation)
- Loading states during hierarchy fetch
- Error dialogs for invalid operations

### Migration Strategy
- Add `parent_id` column as nullable (backward compatible)
- Existing categories remain at root (parent_id = NULL)
- No data migration required
- Update RLS policies if needed (likely unchanged)
