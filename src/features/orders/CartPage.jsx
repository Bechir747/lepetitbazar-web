import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShoppingCart, Trash2, AlertTriangle, Package } from 'lucide-react'
import { getAllProducts } from '../../services/products'
import { confirmOrder } from '../../services/orders'
import useCartStore from '../../store/cartStore'
import { formatCurrency } from '../../lib/currency'
import { SearchBar } from '../../components/ui/SearchBar'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { useNotification } from '../../components/ui/Notification'

export function CartPage() {
  const navigate = useNavigate()
  const { notify } = useNotification()
  const { items, total, addItem, updateQuantity, removeItem, clearCart } = useCartStore()

  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)
  const [isConfirming, setIsConfirming] = useState(false)

  useEffect(() => {
    getAllProducts()
      .then(setProducts)
      .catch(() => notify('Failed to load products.', 'error'))
      .finally(() => setIsLoadingProducts(false))
  }, [])

  const filtered = search.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()))
      )
    : []

  const hasStockWarning = items.some((i) => {
    const product = products.find((p) => p.id === i.product_id)
    return product && i.quantity > product.stock_quantity
  })

  async function handleConfirm() {
    if (items.length === 0) {
      notify('Cart is empty.', 'error')
      return
    }
    setIsConfirming(true)
    try {
      await confirmOrder(items)
      clearCart()
      notify('Order confirmed successfully.', 'success')
      navigate('/orders')
    } catch (err) {
      notify(err.message || 'Failed to confirm order.', 'error')
    } finally {
      setIsConfirming(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-gray-900">New Sale</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Product search */}
        <div className="bg-white border border-gray-200 rounded-md p-4">
          <h2 className="text-sm font-medium text-gray-700 mb-3">Search Products</h2>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name or SKU…"
          />

          {isLoadingProducts ? (
            <LoadingSpinner />
          ) : search.trim() === '' ? (
            <p className="text-sm text-gray-400 mt-4 text-center">
              Type to search for products
            </p>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No products found"
              description="Try a different search term"
            />
          ) : (
            <div className="mt-3 divide-y divide-gray-100">
              {filtered.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatCurrency(product.selling_price)} · Stock:{' '}
                      <span
                        className={
                          product.is_low_stock ? 'text-red-600 font-medium' : ''
                        }
                      >
                        {product.stock_quantity}
                      </span>
                    </p>
                  </div>
                  <button
                    onClick={() => addItem(product, 1)}
                    disabled={product.stock_quantity === 0}
                    className="ml-4 px-3 py-1 text-xs font-medium bg-primary text-white rounded-md hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart */}
        <div className="bg-white border border-gray-200 rounded-md p-4 flex flex-col">
          <h2 className="text-sm font-medium text-gray-700 mb-3">Cart</h2>

          {hasStockWarning && (
            <div className="flex items-center gap-2 mb-3 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 text-sm text-amber-700">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              One or more items exceed available stock.
            </div>
          )}

          {items.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="Cart is empty"
              description="Add products using the search on the left"
            />
          ) : (
            <>
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-2 text-xs text-gray-500 font-medium">Product</th>
                      <th className="text-right py-2 text-xs text-gray-500 font-medium">Price</th>
                      <th className="text-right py-2 text-xs text-gray-500 font-medium">Qty</th>
                      <th className="text-right py-2 text-xs text-gray-500 font-medium">Total</th>
                      <th className="w-8" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {items.map((item) => {
                      const product = products.find((p) => p.id === item.product_id)
                      const overStock = product && item.quantity > product.stock_quantity
                      return (
                        <tr key={item.product_id}>
                          <td className="py-2 text-gray-900 font-medium pr-2">
                            {item.product_name}
                            {overStock && (
                              <span className="ml-1 text-xs text-red-500">
                                (max {product.stock_quantity})
                              </span>
                            )}
                          </td>
                          <td className="py-2 text-right text-gray-600 whitespace-nowrap">
                            {formatCurrency(item.unit_price)}
                          </td>
                          <td className="py-2 text-right">
                            <input
                              type="number"
                              min={1}
                              value={item.quantity}
                              onChange={(e) =>
                                updateQuantity(
                                  item.product_id,
                                  Math.max(1, parseInt(e.target.value, 10) || 1)
                                )
                              }
                              className="w-16 text-right border border-gray-300 rounded px-1 py-0.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                          </td>
                          <td className="py-2 text-right text-gray-900 whitespace-nowrap">
                            {formatCurrency(item.line_total)}
                          </td>
                          <td className="py-2 text-right">
                            <button
                              onClick={() => removeItem(item.product_id)}
                              className="text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-gray-700">Grand Total</span>
                  <span className="text-lg font-semibold text-gray-900">
                    {formatCurrency(total)}
                  </span>
                </div>
                <button
                  onClick={handleConfirm}
                  disabled={isConfirming || hasStockWarning || items.length === 0}
                  className="w-full py-2.5 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isConfirming ? 'Confirming…' : 'Confirm Order'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
