import { supabase } from '../lib/supabase'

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
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) throw error
}
