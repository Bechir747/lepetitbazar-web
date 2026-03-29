import useAuthStore from '../store/authStore'

/**
 * Returns true if the current user has the given permission.
 * Managers always return true. Inactive users always return false.
 * @param {string} permission
 * @returns {boolean}
 */
export function usePermission(permission) {
  const role = useAuthStore((s) => s.role)
  const permissions = useAuthStore((s) => s.permissions)
  const user = useAuthStore((s) => s.user)

  if (!user || user.is_active === false) return false
  if (role === 'manager') return true
  return permissions.includes(permission)
}
