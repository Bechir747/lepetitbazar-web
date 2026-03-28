import { useState, useEffect } from 'react'
import { Users, Pencil } from 'lucide-react'
import { getAllSellers } from '../../services/sellers'
import { useNotification } from '../../components/ui/Notification'
import { SearchBar } from '../../components/ui/SearchBar'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { SellerForm } from './SellerForm'

const PERMISSION_LABELS = {
  manage_products: 'Products',
  manage_categories: 'Categories',
  view_all_orders: 'All Orders',
}

export function SellersPage() {
  const { notify } = useNotification()
  const [sellers, setSellers] = useState([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [formSeller, setFormSeller] = useState(undefined)

  async function load() {
    setIsLoading(true)
    try {
      setSellers(await getAllSellers())
    } catch {
      notify('Failed to load sellers.', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = search.trim()
    ? sellers.filter(
        (s) =>
          s.full_name.toLowerCase().includes(search.toLowerCase()) ||
          (s.email && s.email.toLowerCase().includes(search.toLowerCase()))
      )
    : sellers

  function handleSaved(saved) {
    setSellers((prev) => {
      const idx = prev.findIndex((s) => s.id === saved.id)
      if (idx >= 0) { const u = [...prev]; u[idx] = saved; return u }
      return [...prev, saved].sort((a, b) => a.full_name.localeCompare(b.full_name))
    })
    setFormSeller(undefined)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Sellers</h1>
        <button onClick={() => setFormSeller(null)}
          className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover">
          Add Seller
        </button>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search by name or email…" />

      {isLoading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Users} title="No sellers found"
          description={search ? 'Try a different search term' : 'Add your first seller account'} />
      ) : (
        <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Permissions</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((seller) => (
                  <tr key={seller.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{seller.full_name}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-sm">{seller.email}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                        seller.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {seller.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(seller.permissions ?? []).length === 0 ? (
                          <span className="text-xs text-gray-400">Default only</span>
                        ) : (
                          seller.permissions.map((p) => (
                            <span key={p} className="inline-block px-2 py-0.5 bg-primary/10 text-primary rounded text-xs">
                              {PERMISSION_LABELS[p] ?? p}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setFormSeller(seller)} className="text-gray-400 hover:text-primary" title="Edit">
                        <Pencil className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {formSeller !== undefined && (
        <SellerForm seller={formSeller} onClose={() => setFormSeller(undefined)} onSaved={handleSaved} />
      )}
    </div>
  )
}
