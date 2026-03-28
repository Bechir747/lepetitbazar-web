import { useState, useEffect } from 'react'
import { Tag, Pencil, Trash2 } from 'lucide-react'
import { getAllCategories, deleteCategory } from '../../services/categories'
import { useNotification } from '../../components/ui/Notification'
import { useAuth } from '../../hooks/useAuth'
import { SearchBar } from '../../components/ui/SearchBar'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { CategoryForm } from './CategoryForm'

export function CategoriesPage() {
  const { isManager } = useAuth()
  const { notify } = useNotification()

  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [formCategory, setFormCategory] = useState(undefined)
  const [deleteTarget, setDeleteTarget] = useState(null)

  async function load() {
    setIsLoading(true)
    try {
      setCategories(await getAllCategories())
    } catch {
      notify('Failed to load categories.', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = search.trim()
    ? categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    : categories

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteCategory(deleteTarget)
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget))
      notify('Category deleted.', 'success')
    } catch {
      notify('Cannot delete: products are assigned to this category.', 'error')
    } finally {
      setDeleteTarget(null)
    }
  }

  function handleSaved(saved) {
    setCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === saved.id)
      if (idx >= 0) { const u = [...prev]; u[idx] = { ...saved, product_count: prev[idx].product_count }; return u }
      return [{ ...saved, product_count: 0 }, ...prev]
    })
    setFormCategory(undefined)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Categories</h1>
        <button onClick={() => setFormCategory(null)}
          className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover">
          Add Category
        </button>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search categories…" />

      {isLoading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Tag} title="No categories found"
          description={search ? 'Try a different search term' : 'Add your first category to organize products'} />
      ) : (
        <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Products</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{cat.name}</td>
                  <td className="px-4 py-3 text-gray-500">{cat.description ?? '—'}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{cat.product_count}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setFormCategory(cat)} className="text-gray-400 hover:text-primary" title="Edit">
                        <Pencil className="w-4 h-4" />
                      </button>
                      {isManager && (
                        <button onClick={() => setDeleteTarget(cat.id)} className="text-gray-400 hover:text-red-500" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formCategory !== undefined && (
        <CategoryForm category={formCategory} onClose={() => setFormCategory(undefined)} onSaved={handleSaved} />
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Category"
        message="Are you sure you want to delete this category? This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
