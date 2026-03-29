import { supabase } from '../lib/supabase'

/**
 * Fetch all categories with hierarchical tree structure
 * @returns {Promise<Array>} Categories with depth, children, and product_count
 */
export async function getAllCategoriesWithHierarchy() {
  // Fetch all categories with their product counts
  const { data, error } = await supabase
    .from('categories')
    .select('*, products(count)')
    .order('name')
  if (error) throw error

  // Build flat list with product counts
  const flatCategories = data.map((c) => ({
    ...c,
    product_count: c.products?.[0]?.count ?? 0,
    depth: 0,
    children: [],
  }))

  // Build tree structure
  const categoryMap = new Map(flatCategories.map((c) => [c.id, c]))
  const rootCategories = []

  for (const category of flatCategories) {
    if (category.parent_id) {
      const parent = categoryMap.get(category.parent_id)
      if (parent) {
        // Calculate depth based on parent
        category.depth = parent.depth + 1
        parent.children.push(category)
      } else {
        // Parent not found (orphaned) - treat as root
        rootCategories.push(category)
      }
    } else {
      rootCategories.push(category)
    }
  }

  return rootCategories
}

/**
 * Get all descendant category IDs recursively (for product queries)
 * @param {string} categoryId - Parent category ID
 * @returns {Promise<Array<string>>} Array of descendant category IDs
 */
export async function getDescendantCategoryIds(categoryId) {
  // Use recursive CTE via RPC or fetch all and filter
  // For simplicity, fetch all and build tree in-memory
  const { data, error } = await supabase
    .from('categories')
    .select('id, parent_id')
  if (error) throw error

  const descendants = []
  const queue = [categoryId]

  while (queue.length > 0) {
    const currentId = queue.shift()
    const children = data.filter((c) => c.parent_id === currentId)

    for (const child of children) {
      descendants.push(child.id)
      queue.push(child.id)
    }
  }

  return descendants
}

/**
 * Validate that moving a category to a new parent won't create a circular reference
 * @param {string} categoryId - Category being moved
 * @param {string|null} newParentId - New parent category ID (null = root)
 * @returns {Promise<boolean>} True if valid
 * @throws {Error} If circular reference detected
 */
export async function validateCategoryMove(categoryId, newParentId) {
  if (!newParentId) return true // Moving to root is always safe

  // Get all descendants of the category being moved
  const descendantIds = await getDescendantCategoryIds(categoryId)

  // Check if new parent is a descendant (would create cycle)
  if (descendantIds.includes(newParentId)) {
    throw new Error('Circular reference detected: a category cannot be its own descendant')
  }

  // Check if new parent is the category itself
  if (newParentId === categoryId) {
    throw new Error('Circular reference detected: a category cannot be its own parent')
  }

  return true
}

export async function getAllCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*, products(count)')
    .order('name')
  if (error) throw error

  return data.map((c) => ({
    ...c,
    product_count: c.products?.[0]?.count ?? 0,
  }))
}

export async function createCategory(data) {
  const { data: created, error } = await supabase
    .from('categories')
    .insert(data)
    .select()
    .single()
  if (error) throw error
  return { ...created, product_count: 0 }
}

export async function updateCategory(id, data) {
  // Validate parent_id change to prevent circular references
  if (data.parent_id !== undefined) {
    await validateCategoryMove(id, data.parent_id)
  }

  const { data: updated, error } = await supabase
    .from('categories')
    .update(data)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return updated
}

export async function deleteCategory(id) {
  try {
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (error) throw error
  } catch (error) {
    // Check for foreign key violation (has children)
    if (error.code === '23503') {
      throw new Error('Cannot delete: this category has subcategories. Please remove or reassign them first.')
    }
    throw error
  }
}
