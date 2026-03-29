import { supabase } from '../lib/supabase'

export async function getAllSellers() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'seller')
    .order('full_name')
  if (error) throw error
  return data
}

export async function createSeller({ full_name, email, password, permissions }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name,
        role: 'seller',
        permissions: permissions ?? [],
      },
    },
  })
  if (error) throw error

  // The handle_new_user trigger creates the profile row automatically.
  // Fetch the newly created profile.
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single()
  if (profileError) throw profileError

  return profile
}

export async function updateSeller(id, { full_name, is_active, permissions }) {
  const updates = {}
  if (full_name !== undefined) updates.full_name = full_name
  if (is_active !== undefined) updates.is_active = is_active
  if (permissions !== undefined) updates.permissions = permissions

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}
