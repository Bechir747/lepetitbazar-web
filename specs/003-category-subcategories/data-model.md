# Data Model: Category Subcategory Support

**Feature**: 003-category-subcategories
**Date**: 2026-03-28

## Summary

This feature extends the existing `categories` table with a self-referencing `parent_id` column to enable unlimited hierarchical nesting. No new tables required. Products continue using existing `category_id` FK — they can be assigned to any category level.

---

## Schema Changes

### Table: `categories` (Modified)

**Existing schema**:
```sql
CREATE TABLE public.categories (
  id          uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text         NOT NULL UNIQUE,
  description text,
  created_at  timestamptz  NOT NULL DEFAULT now()
);
```

**Migration to apply**:
```sql
-- Add parent_id column (nullable for backward compatibility)
ALTER TABLE public.categories 
  ADD COLUMN parent_id uuid REFERENCES public.categories(id) ON DELETE RESTRICT;

-- Index for efficient child lookups
CREATE INDEX idx_categories_parent_id ON public.categories(parent_id);

-- Optional: trigger to prevent circular references
CREATE OR REPLACE FUNCTION check_category_cycle()
RETURNS TRIGGER AS $$
BEGIN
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
    RAISE EXCEPTION 'Circular reference detected: a category cannot be its own descendant';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER prevent_category_cycle
  BEFORE INSERT OR UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION check_category_cycle();
```

### Column Details

| Column     | Type   | Constraints                        | Description                           |
|------------|--------|------------------------------------|---------------------------------------|
| `id`       | uuid   | PK, auto-generated                 | Unique category identifier            |
| `name`     | text   | NOT NULL, UNIQUE                   | Category display name                 |
| `description` | text | nullable                          | Optional description                  |
| `parent_id`| uuid   | FK → categories.id, ON DELETE RESTRICT | Parent category (NULL = root level) |
| `created_at`| timestamptz | NOT NULL, default now()     | Creation timestamp                    |

### Indexes

| Index Name | Column(s) | Purpose |
|------------|-----------|---------|
| `categories_pkey` | `id` | Primary key (existing) |
| `categories_name_key` | `name` | Unique constraint (existing) |
| `idx_categories_parent_id` | `parent_id` | Efficient child lookups (new) |

---

## Entity Relationships

```
categories (self-referencing)
    │
    ├── parent_id → categories.id (many-to-one, optional)
    │
    └── ← children (one-to-many, via parent_id)

products
    │
    └── category_id → categories.id (many-to-one, existing)
        └── Products can belong to ANY category level
```

### Cardinality

- **Category → Parent**: Many-to-one (optional)
  - A category can have 0 or 1 parent
  - Root categories have `parent_id = NULL`
- **Category → Children**: One-to-many
  - A category can have 0 to N children
- **Category → Products**: One-to-many
  - Products assigned to exactly one category (any level)

---

## Validation Rules

### Business Constraints

| Rule | Enforcement | Error Message |
|------|-------------|---------------|
| Category cannot be its own descendant | DB trigger + app validation | "Circular reference detected: a category cannot be its own descendant" |
| Cannot delete category with children | FK constraint (`ON DELETE RESTRICT`) | "Cannot delete: this category has subcategories. Please remove or reassign them first." |
| Category name must be unique | Existing UNIQUE constraint | "A category with this name already exists" |
| Parent must exist (if provided) | FK constraint | "Invalid parent category selected" |

### State Transitions

**Category Creation**:
```
NULL (new) → { name, description, parent_id (optional) } → persisted
```

**Category Update**:
```
existing → { name?, description?, parent_id? } → validated (no cycles) → persisted
```

**Category Deletion**:
```
existing → check for children → if none: deleted | if exists: error
```

---

## Recursive Query Patterns

### Get Full Category Tree

```sql
WITH RECURSIVE category_tree AS (
  -- Base case: root categories
  SELECT id, name, description, parent_id, created_at, 0 as depth
  FROM categories WHERE parent_id IS NULL
  
  UNION ALL
  
  -- Recursive case: children
  SELECT c.id, c.name, c.description, c.parent_id, c.created_at, ct.depth + 1
  FROM categories c
  INNER JOIN category_tree ct ON c.parent_id = ct.id
)
SELECT * FROM category_tree 
ORDER BY depth, name;
```

### Get All Descendants of a Category

```sql
WITH RECURSIVE descendants AS (
  SELECT id, name, parent_id, 0 as depth
  FROM categories 
  WHERE parent_id = $category_id
  
  UNION ALL
  
  SELECT c.id, c.name, c.parent_id, d.depth + 1
  FROM categories c
  INNER JOIN descendants d ON c.parent_id = d.id
)
SELECT * FROM descendants ORDER BY depth, name;
```

### Get All Products in Category (Including Subcategories)

```sql
WITH RECURSIVE descendant_categories AS (
  SELECT id FROM categories WHERE parent_id = $category_id
  UNION ALL
  SELECT c.id FROM categories c
  INNER JOIN descendant_categories dc ON c.parent_id = dc.id
)
SELECT p.* FROM products p
WHERE p.category_id = $category_id 
   OR p.category_id IN (SELECT id FROM descendant_categories);
```

### Get Ancestors (for Breadcrumbs)

```sql
WITH RECURSIVE ancestors AS (
  SELECT id, name, parent_id, 0 as depth
  FROM categories 
  WHERE id = $category_id
  
  UNION ALL
  
  SELECT c.id, c.name, c.parent_id, a.depth + 1
  FROM categories c
  INNER JOIN ancestors a ON c.id = a.parent_id
)
SELECT * FROM ancestors ORDER BY depth DESC;
```

---

## Row-Level Security (RLS)

**No changes required** — existing RLS policies on `categories` table continue to apply.

Current policy (from 001-store-core-system):
```sql
-- Managers: full access
CREATE POLICY "Managers can manage categories"
  ON categories
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'manager'
    )
  );

-- Sellers with manage_categories permission: read + create/edit (no delete)
CREATE POLICY "Sellers can view and edit categories"
  ON categories
  FOR SELECT
  TO authenticated
  USING (true); -- All authenticated users can view

-- Insert/update for sellers with permission handled via separate policy
```

**Verification needed**: Ensure RLS policies don't break with recursive queries (they shouldn't — recursion happens within the same table under same user context).

---

## Backward Compatibility

### Existing Categories

- All existing categories have `parent_id = NULL` (root level)
- No data migration required
- Existing product assignments unchanged
- Existing category CRUD operations continue to work

### Existing Code

- `getAllCategories()` — returns flat list, works unchanged
- `createCategory(data)` — works unchanged (parent_id optional)
- `updateCategory(id, data)` — works unchanged
- `deleteCategory(id)` — now fails with FK error if has children (application must handle)

### Migration Path

1. Run schema migration (add `parent_id` column + index + trigger)
2. Deploy updated service layer (optional — existing functions still work)
3. Deploy updated UI (adds parent selector in form, shows hierarchy)
4. No downtime required

---

## Key Entities

### Category

**What it represents**: A classification group for products in a hierarchical structure.

**Key attributes**:
- `id`: Unique identifier
- `name`: Display name (unique)
- `description`: Optional description
- `parent_id`: Optional reference to parent category
- `depth`: Computed level in hierarchy (0 = root)
- `is_leaf`: Computed boolean (true if no children)

**Relationships**:
- Self-referencing: parent → children (one-to-many)
- Products: category → products (one-to-many)

### Product

**What it represents**: An item for sale, assigned to exactly one category (any level).

**No schema changes** — existing `category_id` FK supports any category level.

**Behavior**:
- When viewing a parent category, includes products from all descendant categories
- Products at parent level coexist with subcategories (FR-010)

---

## Notes

- **Max recommended depth**: Unlimited technically, but UI should cap visual indentation at 4-5 levels for usability
- **Performance**: Index on `parent_id` ensures O(1) child lookups; recursive CTEs efficient for typical depths
- **Circular reference trigger**: Optional safety net; application-layer validation should catch most cases
- **Delete restriction**: `ON DELETE RESTRICT` is safer than cascade for this use case
