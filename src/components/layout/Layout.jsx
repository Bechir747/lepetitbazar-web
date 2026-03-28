import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Menu, LogOut } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { Notification } from '../ui/Notification'
import { supabase } from '../../lib/supabase'
import useAuthStore from '../../store/authStore'
import { signOut } from '../../services/auth'

export function Layout({ children }) {
  const location = useLocation()
  const navigate = useNavigate()
  const setUser = useAuthStore((s) => s.setUser)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  async function handleSignOut() {
    await signOut()
    navigate('/login', { replace: true })
  }

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  useEffect(() => {
    async function syncSession() {
      try {
        const { data } = await supabase.auth.refreshSession()
        if (data.session) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.session.user.id)
            .single()
          if (profile) setUser(profile)
        }
      } catch {
        // Session refresh failure is non-fatal — keep existing state
      }
    }
    syncSession()
  }, [location.pathname, setUser])

  return (
    <div className="flex min-h-screen bg-bg-light">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — hidden on mobile unless open */}
      <div className={`fixed inset-y-0 left-0 z-30 transform transition-transform duration-200 lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <main className="flex-1 min-h-screen lg:ml-56">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center px-4 py-3 bg-bg-dark sticky top-0 z-10">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-white p-1"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="ml-3 text-white font-semibold text-sm flex-1">Le Petit Bazar</span>
          <button
            onClick={handleSignOut}
            className="text-gray-400 hover:text-white p-1 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">{children}</div>
      </main>

      <Notification />
    </div>
  )
}
