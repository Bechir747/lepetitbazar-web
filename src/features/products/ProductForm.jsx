import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { getAllCategories } from '../../services/categories'
import { getAllSuppliers } from '../../services/suppliers'
import { createProduct, updateProduct, uploadProductImage } from '../../services/products'
import { useNotification } from '../../components/ui/Notification'

const EMPTY = {
  name: '',
  description: '',
  selling_price: '',
  cost_price: '',
  stock_quantity: '',
  low_stock_threshold: '',
  category_id: '',
  supplier_id: '',
  sku: '',
}

export function ProductForm({ product, onClose, onSaved }) {
  const { notify } = useNotification()
  const [form, setForm] = useState(product ? {
    name: product.name,
    description: product.description ?? '',
    selling_price: product.selling_price,
    cost_price: product.cost_price,
    stock_quantity: product.stock_quantity,
    low_stock_threshold: product.low_stock_threshold,
    category_id: product.category_id,
    supplier_id: product.supplier_id ?? '',
    sku: product.sku ?? '',
  } : EMPTY)
  const [imageFile, setImageFile] = useState(null)
  const [categories, setCategories] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    Promise.all([getAllCategories(), getAllSuppliers()])
      .then(([cats, sups]) => { setCategories(cats); setSuppliers(sups) })
      .catch(() => notify('Failed to load form data.', 'error'))
  }, [])

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.selling_price || Number(form.selling_price) <= 0) e.selling_price = 'Must be > 0'
    if (form.cost_price === '' || Number(form.cost_price) < 0) e.cost_price = 'Must be ≥ 0'
    if (form.stock_quantity === '' || Number(form.stock_quantity) < 0) e.stock_quantity = 'Must be ≥ 0'
    if (form.low_stock_threshold === '' || Number(form.low_stock_threshold) < 0) e.low_stock_threshold = 'Must be ≥ 0'
    if (!form.category_id) e.category_id = 'Required'
    return e
  }

  async function handleSubmit(evt) {
    evt.preventDefault()
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }

    setIsSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        selling_price: Number(form.selling_price),
        cost_price: Number(form.cost_price),
        stock_quantity: parseInt(form.stock_quantity, 10),
        low_stock_threshold: parseInt(form.low_stock_threshold, 10),
        category_id: form.category_id,
        supplier_id: form.supplier_id || null,
        sku: form.sku.trim() || null,
      }

      let saved
      if (product) {
        saved = await updateProduct(product.id, payload)
      } else {
        saved = await createProduct(payload)
      }

      if (imageFile) {
        const url = await uploadProductImage(saved.id, imageFile)
        saved = await updateProduct(saved.id, { image_url: url })
      }

      notify(`Product ${product ? 'updated' : 'created'} successfully.`, 'success')
      onSaved(saved)
    } catch (err) {
      notify(err.message || 'Failed to save product.', 'error')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-md shadow-sm w-full max-w-lg mx-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">
            {product ? 'Edit Product' : 'Add Product'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-4">
          <Field label="Name *" error={errors.name}>
            <input className={input(errors.name)} value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>

          <Field label="Description">
            <textarea className={input()} rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Selling Price *" error={errors.selling_price}>
              <input type="number" step="0.001" min="0.001" className={input(errors.selling_price)} value={form.selling_price} onChange={(e) => set('selling_price', e.target.value)} />
            </Field>
            <Field label="Cost Price *" error={errors.cost_price}>
              <input type="number" step="0.001" min="0" className={input(errors.cost_price)} value={form.cost_price} onChange={(e) => set('cost_price', e.target.value)} />
            </Field>
            <Field label="Stock Quantity *" error={errors.stock_quantity}>
              <input type="number" min="0" className={input(errors.stock_quantity)} value={form.stock_quantity} onChange={(e) => set('stock_quantity', e.target.value)} />
            </Field>
            <Field label="Low Stock Threshold *" error={errors.low_stock_threshold}>
              <input type="number" min="0" className={input(errors.low_stock_threshold)} value={form.low_stock_threshold} onChange={(e) => set('low_stock_threshold', e.target.value)} />
            </Field>
          </div>

          <Field label="Category *" error={errors.category_id}>
            <select className={input(errors.category_id)} value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
              <option value="">Select category…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>

          <Field label="Supplier">
            <select className={input()} value={form.supplier_id} onChange={(e) => set('supplier_id', e.target.value)}>
              <option value="">No supplier</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>

          <Field label="SKU / Barcode">
            <input className={input()} value={form.sku} onChange={(e) => set('sku', e.target.value)} />
          </Field>

          <Field label="Product Image">
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0] || null)}
              className="text-sm text-gray-600 file:mr-3 file:py-1 file:px-3 file:border file:border-gray-300 file:rounded-md file:text-sm file:bg-white file:cursor-pointer" />
          </Field>
        </form>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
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

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}

function input(error) {
  return `w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${
    error ? 'border-red-400' : 'border-gray-300'
  }`
}
