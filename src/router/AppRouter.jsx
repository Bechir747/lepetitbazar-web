import { Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { Layout } from '../components/layout/Layout'

// Auth pages
import { LoginPage } from '../features/auth/LoginPage'
import { ForgotPasswordPage } from '../features/auth/ForgotPasswordPage'

// Lazy-loaded feature pages (split for performance, but kept as direct imports for simplicity per constitution)
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { CartPage } from '../features/orders/CartPage'
import { OrdersPage } from '../features/orders/OrdersPage'
import { ProductsPage } from '../features/products/ProductsPage'
import { CategoriesPage } from '../features/categories/CategoriesPage'
import { SuppliersPage } from '../features/suppliers/SuppliersPage'
import { SellersPage } from '../features/sellers/SellersPage'
import { MySalesPage } from '../features/my-sales/MySalesPage'
import { DailyIncomePage } from '../features/daily-income/DailyIncomePage'
import { DailyJournalPage } from '../features/daily-journal/DailyJournalPage'

function Protected({ roles, permission, children }) {
  return (
    <ProtectedRoute allowedRoles={roles} requiredPermission={permission}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  )
}

export function AppRouter() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Manager only */}
      <Route
        path="/dashboard"
        element={
          <Protected roles={['manager']}>
            <DashboardPage />
          </Protected>
        }
      />
      <Route
        path="/suppliers"
        element={
          <Protected roles={['manager']}>
            <SuppliersPage />
          </Protected>
        }
      />
      <Route
        path="/sellers"
        element={
          <Protected roles={['manager']}>
            <SellersPage />
          </Protected>
        }
      />

      {/* Manager + sellers (all authenticated) */}
      <Route
        path="/cart"
        element={
          <Protected roles={['manager', 'seller']}>
            <CartPage />
          </Protected>
        }
      />
      <Route
        path="/orders"
        element={
          <Protected roles={['manager', 'seller']}>
            <OrdersPage />
          </Protected>
        }
      />
      <Route
        path="/products"
        element={
          <Protected roles={['manager', 'seller']} permission="manage_products">
            <ProductsPage />
          </Protected>
        }
      />
      <Route
        path="/categories"
        element={
          <Protected roles={['manager', 'seller']} permission="manage_categories">
            <CategoriesPage />
          </Protected>
        }
      />

      {/* Seller only */}
      <Route
        path="/my-sales"
        element={
          <Protected roles={['manager', 'seller']}>
            <MySalesPage />
          </Protected>
        }
      />
      <Route
        path="/daily-income"
        element={
          <Protected roles={['seller']}>
            <DailyIncomePage />
          </Protected>
        }
      />
      <Route
        path="/daily-journal"
        element={
          <Protected roles={['seller']}>
            <DailyJournalPage />
          </Protected>
        }
      />

      {/* Fallback */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
