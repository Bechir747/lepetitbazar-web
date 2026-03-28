import { useState } from 'react'
import { X } from 'lucide-react'
import { createCategory, updateCategory } from '../../services/categories'
import { useNotification } from '../../components/ui/Notification'

export function CategoryForm({ category, onClose, onSaved }) {
  const { notify } = useNotification()
  const [name, setName] = useState(category?.name ?? '')
  const [description, setDescription] = useState(category?.description ?? '')
  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(evt) {
    evt.preventDefault()
    if (!name.trim()) {
      setErrors({ name: 'Required' })
      return
    }
    setErrors({})
    setIsSaving(true)
    try {
      const payload = { name: name.trim(), description: description.trim() || null }
      const saved = category
        ? await updateCategory(category.id, payload)
        : await createCategory(payload)
      notify(`Category ${category ? 'updated' : 'created'} successfully.`, 'success')
      onSaved(saved)
    } catch (err) {
      if (err.code === '23505') {
        setErrors({ name: 'A category with this name already exists.' })
      } else {
        notify(err.message || 'Failed to save category.', 'error')
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-md shadow-sm w-full max-w-sm mx-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">
            {category ? 'Edit Category' : 'Add Category'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-4 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input
              value={name}
              onChange={(e) => { setName(e.target.value); setErrors({}) }}
              className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${errors.name ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={isSaving}
              className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover disabled:opacity-60">
              {isSaving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
