import { useState, useEffect } from 'react'
import { ClipboardList } from 'lucide-react'
import { getOrders } from '../../services/orders'
import { formatCurrency } from '../../lib/currency'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { SearchBar } from '../../components/ui/SearchBar'
import { OrderDetail } from '../orders/OrderDetail'
import { useNotification } from '../../components/ui/Notification'

function defaultMonthRange() {
  const now = new Date()
  const from = new Date(now.getFullYear(), now.getMonth(), 1)
  return {
    dateFrom: from.toISOString().slice(0, 10),
    dateTo: now.toISOString().slice(0, 10),
  }
}

export function MySalesPage() {
  const { notify } = useNotification()
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState(defaultMonthRange().dateFrom)
  const [dateTo, setDateTo] = useState(defaultMonthRange().dateTo)
  const [selectedOrderId, setSelectedOrderId] = useState(null)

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
      setOrders(await getOrders(filters))
    } catch {
      notify('Failed to load sales.', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { load() }, [dateFrom, dateTo])

  const filtered = search.trim()
    ? orders.filter((o) => o.id.slice(-8).toLowerCase().includes(search.toLowerCase()))
    : orders

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-gray-900">My Sales</h1>

      <SearchBar value={search} onChange={setSearch} placeholder="Search by order ID…" />

      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">From</label>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
            className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">To</label>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
            className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No sales found"
          description="No sales found for the selected period" />
      ) : (
        <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedOrderId(order.id)}>
                  <td className="px-4 py-3 font-mono text-xs text-gray-600">#{order.id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{new Date(order.created_at).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                      order.status === 'confirmed'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {order.order_items?.[0]?.count ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">{formatCurrency(order.total_amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <OrderDetail orderId={selectedOrderId} onClose={() => setSelectedOrderId(null)} />
    </div>
  )
}
