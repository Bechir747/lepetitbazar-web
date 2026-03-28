import { useState } from 'react'
import { X } from 'lucide-react'
import { createSeller, updateSeller } from '../../services/sellers'
import { useNotification } from '../../components/ui/Notification'

const PERMISSIONS = [
  { value: 'manage_products', label: 'Can manage products (add/edit only)' },
  { value: 'manage_categories', label: 'Can manage categories (add/edit only)' },
  { value: 'view_all_orders', label: 'Can view all orders' },
]

export function SellerForm({ seller, onClose, onSaved }) {
  const { notify } = useNotification()
  const isEdit = !!seller

  const [fullName, setFullName] = useState(seller?.full_name ?? '')
  const [email, setEmail] = useState(seller?.email ?? '')
  const [password, setPassword] = useState('')
  const [isActive, setIsActive] = useState(seller?.is_active ?? true)
  const [permissions, setPermissions] = useState(seller?.permissions ?? [])
  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  function togglePermission(perm) {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    )
  }

  function validate() {
    const e = {}
    if (!fullName.trim()) e.fullName = 'Required'
    if (!isEdit && !email.trim()) e.email = 'Required'
    if (!isEdit && !password) e.password = 'Required'
    return e
  }

  async function handleSubmit(evt) {
    evt.preventDefault()
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    setErrors({})
    setIsSaving(true)
    try {
      let saved
      if (isEdit) {
        saved = await updateSeller(seller.id, {
          full_name: fullName.trim(),
          is_active: isActive,
          permissions,
        })
      } else {
        saved = await createSeller({
          full_name: fullName.trim(),
          email: email.trim(),
          password,
          permissions,
        })
      }
      notify(`Seller ${isEdit ? 'updated' : 'created'} successfully.`, 'success')
      onSaved(saved)
    } catch (err) {
      notify(err.message || 'Failed to save seller.', 'error')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-md shadow-sm w-full max-w-md mx-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">
            {isEdit ? 'Edit Seller' : 'Add Seller'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input value={fullName} onChange={(e) => { setFullName(e.target.value); setErrors((ex) => ({ ...ex, fullName: undefined })) }}
              className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${errors.fullName ? 'border-red-400' : 'border-gray-300'}`} />
            {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
          </div>

          {!isEdit && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors((ex) => ({ ...ex, email: undefined })) }}
                  className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${errors.email ? 'border-red-400' : 'border-gray-300'}`} />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); setErrors((ex) => ({ ...ex, password: undefined })) }}
                  className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${errors.password ? 'border-red-400' : 'border-gray-300'}`} />
                {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
              </div>
            </>
          )}

          {isEdit && (
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-gray-700">Account Status</label>
              <button type="button" onClick={() => setIsActive((v) => !v)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${isActive ? 'bg-primary' : 'bg-gray-300'}`}>
                <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${isActive ? 'translate-x-4' : 'translate-x-1'}`} />
              </button>
              <span className={`text-sm ${isActive ? 'text-green-600' : 'text-gray-500'}`}>
                {isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          )}

          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Permissions</p>
            <div className="flex flex-col gap-2">
              {PERMISSIONS.map(({ value, label }) => (
                <label key={value} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={permissions.includes(value)} onChange={() => togglePermission(value)}
                    className="rounded border-gray-300 text-primary focus:ring-primary" />
                  <span className="text-sm text-gray-700">{label}</span>
                </label>
              ))}
            </div>
          </div>
        </form>

        <div className="px-5 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button type="button" onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={isSaving}
            className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover disabled:opacity-60">
            {isSaving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
