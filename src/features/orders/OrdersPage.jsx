import { useState, useEffect } from 'react'
import { ClipboardList } from 'lucide-react'
import { getOrders, cancelOrder } from '../../services/orders'
import { formatCurrency } from '../../lib/currency'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { OrderDetail } from './OrderDetail'
import { useAuth } from '../../hooks/useAuth'
import { useNotification } from '../../components/ui/Notification'
import { SearchBar } from '../../components/ui/SearchBar'

export function OrdersPage() {
  const { isManager } = useAuth()
  const { notify } = useNotification()

  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [isCancelling, setIsCancelling] = useState(false)

  async function load() {
    setIsLoading(true)
    try {
      const filters = {}
      if (dateFrom) filters.dateFrom = new Date(dateFrom).toISOString()
      if (dateTo) {
        const end = new Date(dateTo)
        end.setDate(end.getDate() + 1)
        filters.dateTo = end.toISOString()
      }
      const data = await getOrders(filters)
      setOrders(data)
    } catch {
      notify('Failed to load orders.', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { load() }, [dateFrom, dateTo])

  const filtered = search.trim()
    ? orders.filter((o) => o.id.slice(-8).toLowerCase().includes(search.toLowerCase()))
    : orders

  async function handleCancel() {
    if (!cancelTarget) return
    setIsCancelling(true)
    try {
      await cancelOrder(cancelTarget)
      setOrders((prev) =>
        prev.map((o) =>
          o.id === cancelTarget ? { ...o, status: 'cancelled' } : o
        )
      )
      notify('Order cancelled and stock restored.', 'success')
    } catch (err) {
      notify(err.message || 'Failed to cancel order.', 'error')
    } finally {
      setIsCancelling(false)
      setCancelTarget(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Orders</h1>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search by order ID…" />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">From</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">To</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        {(dateFrom || dateTo) && (
          <button
            onClick={() => { setDateFrom(''); setDateTo('') }}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Clear
          </button>
        )}
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders found"
          description="No orders match the selected filters"
        />
      ) : (
        <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  {isManager && (
                    <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Seller
                    </th>
                  )}
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                  {isManager && (
                    <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedOrderId(order.id)}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">
                      #{order.id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {new Date(order.created_at).toLocaleString()}
                    </td>
                    {isManager && (
                      <td className="px-4 py-3 text-gray-900">{order.seller_name}</td>
                    )}
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                          order.status === 'confirmed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900 whitespace-nowrap">
                      {formatCurrency(order.total_amount)}
                    </td>
                    {isManager && (
                      <td className="px-4 py-3 text-right">
                        {order.status === 'confirmed' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              setCancelTarget(order.id)
                            }}
                            className="text-sm text-red-600 hover:text-red-700"
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <OrderDetail
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
      />

      <ConfirmDialog
        isOpen={!!cancelTarget}
        title="Cancel Order"
        message="This will cancel the order and restore the stock for all items. This cannot be undone."
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  )
}
