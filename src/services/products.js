import { supabase } from '../lib/supabase'

export async function getAllProducts(filters = {}) {
  let query = supabase
    .from('products')
    .select(`
      *,
      categories ( name ),
      suppliers ( name )
    `)
    .order('name')

  if (filters.categoryId) {
    query = query.eq('category_id', filters.categoryId)
  }

  const { data, error } = await query
  if (error) throw error

  return data.map((p) => ({
    ...p,
    category_name: p.categories?.name ?? null,
    supplier_name: p.suppliers?.name ?? null,
    is_low_stock: p.stock_quantity <= p.low_stock_threshold,
  }))
}

export async function getProduct(id) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      categories ( name ),
      suppliers ( name )
    `)
    .eq('id', id)
    .single()
  if (error) throw error

  return {
    ...data,
    category_name: data.categories?.name ?? null,
    supplier_name: data.suppliers?.name ?? null,
    is_low_stock: data.stock_quantity <= data.low_stock_threshold,
  }
}

export async function createProduct(data) {
  const { data: created, error } = await supabase
    .from('products')
    .insert(data)
    .select(`*, categories(name), suppliers(name)`)
    .single()
  if (error) throw error

  return {
    ...created,
    category_name: created.categories?.name ?? null,
    supplier_name: created.suppliers?.name ?? null,
    is_low_stock: created.stock_quantity <= created.low_stock_threshold,
  }
}

export async function updateProduct(id, data) {
  const { data: updated, error } = await supabase
    .from('products')
    .update(data)
    .eq('id', id)
    .select(`*, categories(name), suppliers(name)`)
    .single()
  if (error) throw error

  return {
    ...updated,
    category_name: updated.categories?.name ?? null,
    supplier_name: updated.suppliers?.name ?? null,
    is_low_stock: updated.stock_quantity <= updated.low_stock_threshold,
  }
}

export async function deleteProduct(id) {
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw error
}

export async function uploadProductImage(productId, file) {
  const ext = file.name.split('.').pop()
  const path = `${productId}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(path, file, { upsert: true })
  if (uploadError) throw uploadError

  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  return data.publicUrl
}
