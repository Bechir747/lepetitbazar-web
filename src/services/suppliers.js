import { supabase } from '../lib/supabase'

export async function getAllSuppliers() {
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .order('name')
  if (error) throw error
  return data
}

export async function createSupplier(data) {
  const { data: created, error } = await supabase
    .from('suppliers')
    .insert(data)
    .select()
    .single()
  if (error) throw error
  return created
}

export async function updateSupplier(id, data) {
  const { data: updated, error } = await supabase
    .from('suppliers')
    .update(data)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return updated
}

export async function deleteSupplier(id) {
  const { error } = await supabase.from('suppliers').delete().eq('id', id)
  if (error) throw error
}
