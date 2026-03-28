import { supabase } from '../lib/supabase'
import useAuthStore from '../store/authStore'

async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) throw error
  return data
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error

  const profile = await fetchProfile(data.user.id)
  if (!profile.is_active) {
    await supabase.auth.signOut()
    throw new Error('Your account has been deactivated. Please contact the manager.')
  }

  useAuthStore.getState().setUser(profile)
  return { user: data.user, session: data.session }
}

export async function signOut() {
  await supabase.auth.signOut()
  useAuthStore.getState().clearUser()
}

export async function sendPasswordResetEmail(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw error
}

export async function getCurrentUser() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    useAuthStore.getState().setLoading(false)
    return null
  }

  try {
    const profile = await fetchProfile(session.user.id)
    useAuthStore.getState().setUser(profile)
    return profile
  } catch {
    useAuthStore.getState().setLoading(false)
    return null
  }
}

export async function refreshSession() {
  const { data, error } = await supabase.auth.refreshSession()
  if (error) throw error
  if (!data.session) return null

  const profile = await fetchProfile(data.session.user.id)
  useAuthStore.getState().setUser(profile)
  return profile
}
