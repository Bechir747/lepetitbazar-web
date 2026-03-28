import { useState, useEffect } from 'react'
import { DollarSign } from 'lucide-react'
import { getDailyIncome } from '../../services/orders'
import { formatCurrency } from '../../lib/currency'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { useNotification } from '../../components/ui/Notification'

export function DailyIncomePage() {
  const { notify } = useNotification()
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    getDailyIncome()
      .then(setData)
      .catch(() => notify('Failed to load daily income.', 'error'))
      .finally(() => setIsLoading(false))
  }, [])

  if (isLoading) return <LoadingSpinner />

  if (!data) return null

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-gray-900">Daily Income</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-200 rounded-md p-6 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
            <DollarSign className="w-6 h-6 text-primary" />
          </div>
          <p className="text-sm text-gray-500 mb-1">Total Revenue Today</p>
          <p className="text-3xl font-bold text-gray-900">{formatCurrency(data.totalRevenue)}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-6 flex flex-col items-center justify-center text-center">
          <p className="text-sm text-gray-500 mb-1">Orders Completed Today</p>
          <p className="text-3xl font-bold text-gray-900">{data.orderCount}</p>
        </div>
      </div>

      {data.orders.length === 0 ? (
        <EmptyState
          icon={DollarSign}
          title="No sales yet today"
          description="Your sales will appear here as you confirm orders"
        />
      ) : (
        <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-700">Today's Orders</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                <th className="text-right px-4 py-2.5 text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">
                    {new Date(order.created_at).toLocaleTimeString()}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-gray-500">
                    #{order.id.slice(-8).toUpperCase()}
                  </td>
                  <td className="px-4 py-2.5 text-right font-medium text-gray-900">
                    {formatCurrency(order.total_amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
