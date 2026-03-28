import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { usePermission } from '../hooks/usePermission'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

function roleHome(role) {
  return role === 'manager' ? '/dashboard' : '/my-sales'
}

/**
 * @param {{ allowedRoles: string[], requiredPermission?: string, children: React.ReactNode }} props
 */
export function ProtectedRoute({ allowedRoles, requiredPermission, children }) {
  const { isAuthenticated, role, isLoading } = useAuth()
  const hasPermission = usePermission(requiredPermission ?? '__none__')

  if (isLoading) return <LoadingSpinner fullPage />

  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={roleHome(role)} replace />
  }

  if (requiredPermission && !hasPermission) {
    return <Navigate to={roleHome(role)} replace />
  }

  return children
}
