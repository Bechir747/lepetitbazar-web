import useAuthStore from '../store/authStore'

export function useAuth() {
  const user = useAuthStore((s) => s.user)
  const role = useAuthStore((s) => s.role)
  const permissions = useAuthStore((s) => s.permissions)
  const isLoading = useAuthStore((s) => s.isLoading)

  return {
    user,
    role,
    permissions,
    isAuthenticated: !!user,
    isLoading,
    isManager: role === 'manager',
  }
}
