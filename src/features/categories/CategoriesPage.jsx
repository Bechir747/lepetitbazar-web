import { useState, useEffect } from 'react'
import { Tag, Pencil, Trash2 } from 'lucide-react'
import { getAllCategoriesWithHierarchy, deleteCategory } from '../../services/categories'
import { useNotification } from '../../components/ui/Notification'
import { useAuth } from '../../hooks/useAuth'
import { SearchBar } from '../../components/ui/SearchBar'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { CategoryForm } from './CategoryForm'
import { CategoryTreeItem } from './CategoryTreeItem'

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
      const data = await getAllCategoriesWithHierarchy()
      setCategories(data)
    } catch {
      notify('Failed to load categories.', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  // Filter categories recursively (include parent + all descendants if match)
  function filterCategories(cats, searchTerm) {
    if (!searchTerm.trim()) return cats
    
    const term = searchTerm.toLowerCase()
    return cats.reduce((acc, cat) => {
      const matches = cat.name.toLowerCase().includes(term)
      const filteredChildren = cat.children ? filterCategories(cat.children, searchTerm) : []
      
      if (matches || filteredChildren.length > 0) {
        acc.push({ ...cat, children: filteredChildren })
      }
      return acc
    }, [])
  }

  const filtered = filterCategories(categories, search)

  async function handleDelete(id) {
    if (!deleteTarget) return
    try {
      await deleteCategory(deleteTarget)
      await load() // Reload to get fresh tree
      notify('Category deleted.', 'success')
    } catch (err) {
      // Handle both product FK and subcategory FK errors
      if (err.message?.includes('subcategories')) {
        notify(err.message, 'error')
      } else {
        notify('Cannot delete: products are assigned to this category.', 'error')
      }
    } finally {
      setDeleteTarget(null)
    }
  }

  function handleEdit(category) {
    setFormCategory(category)
  }

  function handleSaved(saved) {
    // Reload to get fresh tree structure
    load()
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
                <CategoryTreeItem
                  key={cat.id}
                  category={cat}
                  onEdit={handleEdit}
                  onDelete={(id) => setDeleteTarget(id)}
                  isManager={isManager}
                  depth={0}
                />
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
        onConfirm={() => handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
