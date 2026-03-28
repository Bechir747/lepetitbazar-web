import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Tag,
  Truck,
  ClipboardList,
  Users,
  BookOpen,
  DollarSign,
  Store,
  LogOut,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { usePermission } from '../../hooks/usePermission'
import { signOut } from '../../services/auth'

function NavItem({ to, icon: Icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-2.5 text-sm rounded-md transition-colors ${
          isActive
            ? 'bg-primary text-white font-medium'
            : 'text-gray-300 hover:bg-white/10 hover:text-white'
        }`
      }
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </NavLink>
  )
}

export function Sidebar() {
  const { user, isManager } = useAuth()
  const canManageProducts = usePermission('manage_products')
  const canManageCategories = usePermission('manage_categories')
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="w-56 h-full bg-bg-dark flex flex-col">
      <div className="flex items-center gap-2 px-4 py-5 border-b border-white/10 shrink-0">
        <Store className="w-5 h-5 text-primary" />
        <span className="font-semibold text-white text-sm tracking-wide">
          Le Petit Bazar
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2 flex flex-col gap-0.5">
        {isManager && (
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
        )}

        <NavItem to="/cart" icon={ShoppingCart} label="New Sale" />

        {/* Orders: manager always, sellers always (scope handled by RLS) */}
        <NavItem to="/orders" icon={ClipboardList} label="Orders" />

        {(isManager || canManageProducts) && (
          <NavItem to="/products" icon={Package} label="Products" />
        )}

        {(isManager || canManageCategories) && (
          <NavItem to="/categories" icon={Tag} label="Categories" />
        )}

        {isManager && (
          <NavItem to="/suppliers" icon={Truck} label="Suppliers" />
        )}

        {isManager && (
          <NavItem to="/sellers" icon={Users} label="Sellers" />
        )}

        {!isManager && (
          <>
            <div className="px-4 pt-4 pb-1">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                My Performance
              </span>
            </div>
            <NavItem to="/my-sales" icon={ClipboardList} label="My Sales" />
            <NavItem to="/daily-income" icon={DollarSign} label="Daily Income" />
            <NavItem to="/daily-journal" icon={BookOpen} label="Daily Journal" />
          </>
        )}
      </nav>

      <div className="border-t border-white/10 px-4 py-3 shrink-0">
        <div className="mb-2">
          <p className="text-sm font-medium text-white truncate">{user?.full_name}</p>
          {user?.email && (
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
          )}
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors w-full"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
