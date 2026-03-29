-- =============================================================================
-- lepetitbazar — Category Subcategory Support
-- Migration: Add parent_id column for hierarchical categories
-- Branch: 003-category-subcategories | Date: 2026-03-28
-- Run in Supabase SQL Editor
-- =============================================================================

-- Add parent_id column (nullable for backward compatibility)
ALTER TABLE public.categories
  ADD COLUMN parent_id uuid REFERENCES public.categories(id) ON DELETE RESTRICT;

-- Index for efficient child lookups
CREATE INDEX idx_categories_parent_id ON public.categories(parent_id);

-- Trigger function to prevent circular references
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
    RAISE EXCEPTION 'Circular reference detected: a category cannot be its own descendant';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach trigger to categories table
CREATE TRIGGER prevent_category_cycle
  BEFORE INSERT OR UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION check_category_cycle();

-- Comment documenting the migration
COMMENT ON COLUMN public.categories.parent_id IS 'Parent category ID (NULL = root level). Enables hierarchical category structure.';
