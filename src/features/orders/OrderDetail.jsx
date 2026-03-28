import { useEffect, useState } from 'react'
import { X, ClipboardList } from 'lucide-react'
import { getOrderDetail } from '../../services/orders'
import { formatCurrency } from '../../lib/currency'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { useNotification } from '../../components/ui/Notification'

export function OrderDetail({ orderId, onClose }) {
  const { notify } = useNotification()
  const [order, setOrder] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!orderId) return
    setIsLoading(true)
    getOrderDetail(orderId)
      .then(setOrder)
      .catch(() => notify('Failed to load order details.', 'error'))
      .finally(() => setIsLoading(false))
  }, [orderId])

  if (!orderId) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-md shadow-sm w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-gray-500" />
            <h2 className="text-base font-semibold text-gray-900">
              Order #{orderId.slice(-8).toUpperCase()}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {isLoading ? (
            <LoadingSpinner />
          ) : !order ? (
            <p className="text-sm text-gray-500">Order not found.</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                  <p className="text-gray-500">Seller</p>
                  <p className="font-medium text-gray-900">{order.seller_name}</p>
                </div>
                <div>
                  <p className="text-gray-500">Date</p>
                  <p className="font-medium text-gray-900">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Status</p>
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                      order.status === 'confirmed'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <div>
                  <p className="text-gray-500">Total</p>
                  <p className="font-semibold text-gray-900">
                    {formatCurrency(order.total_amount)}
                  </p>
                </div>
              </div>

              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 text-xs text-gray-500 font-medium">Product</th>
                    <th className="text-right py-2 text-xs text-gray-500 font-medium">Unit Price</th>
                    <th className="text-right py-2 text-xs text-gray-500 font-medium">Qty</th>
                    <th className="text-right py-2 text-xs text-gray-500 font-medium">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(order.items ?? []).map((item) => (
                    <tr key={item.id}>
                      <td className="py-2 text-gray-900">{item.product_name}</td>
                      <td className="py-2 text-right text-gray-600">
                        {formatCurrency(item.unit_price)}
                      </td>
                      <td className="py-2 text-right text-gray-600">{item.quantity}</td>
                      <td className="py-2 text-right font-medium text-gray-900">
                        {formatCurrency(item.line_total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
