import { useState, useEffect } from 'react'
import { Truck, Pencil, Trash2 } from 'lucide-react'
import { getAllSuppliers, deleteSupplier } from '../../services/suppliers'
import { useNotification } from '../../components/ui/Notification'
import { SearchBar } from '../../components/ui/SearchBar'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { SupplierForm } from './SupplierForm'

export function SuppliersPage() {
  const { notify } = useNotification()
  const [suppliers, setSuppliers] = useState([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [formSupplier, setFormSupplier] = useState(undefined)
  const [deleteTarget, setDeleteTarget] = useState(null)

  async function load() {
    setIsLoading(true)
    try {
      setSuppliers(await getAllSuppliers())
    } catch {
      notify('Failed to load suppliers.', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = search.trim()
    ? suppliers.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))
    : suppliers

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteSupplier(deleteTarget)
      setSuppliers((prev) => prev.filter((s) => s.id !== deleteTarget))
      notify('Supplier deleted.', 'success')
    } catch {
      notify('Cannot delete: products are linked to this supplier.', 'error')
    } finally {
      setDeleteTarget(null)
    }
  }

  function handleSaved(saved) {
    setSuppliers((prev) => {
      const idx = prev.findIndex((s) => s.id === saved.id)
      if (idx >= 0) { const u = [...prev]; u[idx] = saved; return u }
      return [saved, ...prev]
    })
    setFormSupplier(undefined)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Suppliers</h1>
        <button onClick={() => setFormSupplier(null)}
          className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover">
          Add Supplier
        </button>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search suppliers…" />

      {isLoading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Truck} title="No suppliers found"
          description={search ? 'Try a different search term' : 'Add your first supplier'} />
      ) : (
        <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Contact Person</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{s.name}</td>
                    <td className="px-4 py-3 text-gray-600">{s.contact_person ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{s.phone ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{s.email ?? '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setFormSupplier(s)} className="text-gray-400 hover:text-primary" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteTarget(s.id)} className="text-gray-400 hover:text-red-500" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {formSupplier !== undefined && (
        <SupplierForm supplier={formSupplier} onClose={() => setFormSupplier(undefined)} onSaved={handleSaved} />
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Supplier"
        message="Are you sure you want to delete this supplier?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
