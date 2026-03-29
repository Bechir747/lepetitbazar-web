import { useState, useEffect } from 'react'
import { BookOpen } from 'lucide-react'
import { getDailyJournal } from '../../services/orders'
import { formatCurrency } from '../../lib/currency'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { useNotification } from '../../components/ui/Notification'

export function DailyJournalPage() {
  const { notify } = useNotification()
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    getDailyJournal()
      .then(setData)
      .catch(() => notify('Failed to load daily journal.', 'error'))
      .finally(() => setIsLoading(false))
  }, [])

  if (isLoading) return <LoadingSpinner />

  if (!data) return null

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-gray-900">Daily Journal</h1>

      {data.orders.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No transactions yet today"
          description="Your sales journal will appear here as you confirm orders"
        />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {data.orders.map((order, idx) => (
              <div key={order.id} className="bg-white border border-gray-200 rounded-md p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-gray-400 w-6 text-center">{idx + 1}</span>
                    <div>
                      <p className="text-xs text-gray-400">
                        {new Date(order.created_at).toLocaleTimeString()}
                      </p>
                      <p className="font-mono text-xs text-gray-500">
                        #{order.id.slice(-8).toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900">{formatCurrency(order.total_amount)}</p>
                </div>
                <div className="pl-9 flex flex-col gap-0.5">
                  {(order.items ?? []).map((item) => (
                    <p key={item.id} className="text-sm text-gray-600">
                      {item.product_name}{' '}
                      <span className="text-gray-400">× {item.quantity}</span>
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-gray-200 rounded-md p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Orders</p>
              <p className="text-lg font-bold text-gray-900">{data.orderCount}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Total Revenue</p>
              <p className="text-lg font-bold text-gray-900">{formatCurrency(data.totalRevenue)}</p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
